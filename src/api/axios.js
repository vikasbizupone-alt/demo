import axios from "axios";
import apiLayout from "./apiLayout";

const api = axios.create({
    headers: {
        "Content-Type": "application/json"
    }
});

const isLoginRequest = (url = "") =>
    /\/Account\/(AdminLogin|UserLogin)/i.test(url);

const hasAuthorization = (config) =>
    Boolean(config?.headers?.Authorization || config?.headers?.authorization);

const isExpiredResponse = (response) =>
    Number(response?.data?.statusCode) === 401 && response?.data?.isSuccess === false;

let refreshPromise = null;

const clearSession = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
};

const redirectToLogin = () => {
    const path = window.location.pathname;
    if (path === "/login" || path === "/admin/login") return;

    const loginPath = path.startsWith("/admin") ? "/admin/login" : "/login";
    window.location.replace(loginPath);
};

// Finds a token by key name anywhere in the refresh response, so the code
// works whether the API nests it under data, authenticationResponse, etc.
const findToken = (payload, keyName, depth = 0) => {
    if (!payload || typeof payload !== "object" || depth > 4) return null;

    for (const [key, value] of Object.entries(payload)) {
        if (key.toLowerCase() === keyName && typeof value === "string" && value.trim()) {
            return value.trim();
        }
    }
    for (const value of Object.values(payload)) {
        const found = findToken(value, keyName, depth + 1);
        if (found) return found;
    }
    return null;
};

const getBearerToken = (config) =>
    String(config?.headers?.Authorization || config?.headers?.authorization || "")
        .replace(/^Bearer\s+/i, "")
        .trim();

// The refresh token lives in the httpOnly cookie, so it is sent automatically
// with credentials and is never stored in localStorage. The new access token
// from the response replaces the stored one. Concurrent 401s share one call.
const refreshAccessToken = () => {
    if (refreshPromise) return refreshPromise;

    refreshPromise = axios.post(apiLayout.refresh, {}, {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
    }).then((response) => {
        const newAccessToken = findToken(response.data, "accesstoken");
        if (!newAccessToken) {
            console.error("Refresh API returned no access token", response.data);
            throw new Error("Refresh token failed");
        }

        localStorage.setItem("accessToken", newAccessToken);
        return newAccessToken;
    }).finally(() => {
        refreshPromise = null;
    });

    return refreshPromise;
};

const retryWithNewToken = async (originalRequest) => {
    originalRequest._retry = true;

    let accessToken = localStorage.getItem("accessToken");

    // A request that failed with the old token after another request already
    // refreshed it only needs a retry. Refreshing again could fail because the
    // refresh token was already used, and that would wrongly end the session.
    const alreadyRefreshed = accessToken && accessToken !== getBearerToken(originalRequest);

    if (!alreadyRefreshed) {
        try {
            accessToken = await refreshAccessToken();
        } catch (error) {
            // Only a failed refresh ends the session.
            clearSession();
            redirectToLogin();
            throw error;
        }
    }

    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
    return api(originalRequest);
};

const canRefresh = (config) =>
    Boolean(config)
    && hasAuthorization(config)
    && !config._retry
    && !config.skipAuthRefresh
    && !isLoginRequest(config.url)
    && config.url !== apiLayout.refresh;

// Refreshable requests follow the stored session. Login verification and logout
// must use the exact bearer token supplied by their caller.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("accessToken");
    if (token && !config.skipAuthRefresh && hasAuthorization(config) && !isLoginRequest(config.url)) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => {
        // Some endpoints answer HTTP 200 with statusCode 401 in the body.
        if (isExpiredResponse(response) && canRefresh(response.config)) {
            return retryWithNewToken(response.config);
        }
        return response;
    },
    (error) => {
        if (error.response?.status === 401 && canRefresh(error.config)) {
            return retryWithNewToken(error.config);
        }
        return Promise.reject(error);
    },
);

export default api;
