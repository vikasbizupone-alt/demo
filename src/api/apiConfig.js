const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const API = {
  AUTH: `${BASE_URL}${import.meta.env.VITE_API_AUTH_ROUTE}/api`,

  USERS: `${BASE_URL}${import.meta.env.VITE_API_USER_ROUTE}/api`,

  WEBFRONT: `${BASE_URL}${import.meta.env.VITE_API_WEBFRONT_ROUTE}/api`,

  BIZTAV: `${BASE_URL}${import.meta.env.VITE_API_BIZTAV_ROUTE}/api`,
  MASTERS: `${BASE_URL}${import.meta.env.VITE_API_MASTERS_ROUTE}/api`,
  
};

export const ImageBaseURL = import.meta.env.VITE_IMAGE_BASE_URL;