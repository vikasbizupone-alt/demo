import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { IconEye, IconEyeOff } from "@tabler/icons-react";

import { Input } from "../../../components/inputs/InputField";
import ScreenLoader from "../../../components/common/ScreenLoader";
import { adminLogin, getUserProfile } from "../../../api/apiServices";
import { setAuthSession } from "../../../redux/authSlice";
import { isAdminRole, toProfileUser } from "../../../utils/auth";

const restoreAccessToken = (previousToken) => {
  if (previousToken) localStorage.setItem("accessToken", previousToken);
  else localStorage.removeItem("accessToken");
};

const AdminLogin = () => {
  const dispatch = useDispatch();
  const { status, isAuthenticated, role } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.username.trim()) newErrors.username = "Please enter your username.";
    if (!formData.password) newErrors.password = "Please enter your password.";

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    let signedIn = false;
    const previousToken = localStorage.getItem("accessToken");

    try {
      setLoading(true);
      setServerError("");

      const response = await adminLogin({
        username: formData.username.trim(),
        password: formData.password,
      });

      const data = response.data;
      const accessToken = data?.data?.authenticationResponse?.accessToken;

      if (!data?.isSuccess || !accessToken) {
        setServerError("The username or password is incorrect.");
        return;
      }

      localStorage.setItem("accessToken", accessToken);

      const profileResponse = await getUserProfile(accessToken, { skipAuthRefresh: true });
      const user = toProfileUser(profileResponse.data?.data);

      if (!profileResponse.data?.isSuccess || !user || user.isAuthenticated === false) {
        restoreAccessToken(previousToken);
        setServerError("We couldn't load your profile. Please try signing in again.");
        return;
      }

      if (!isAdminRole(user.role)) {
        restoreAccessToken(previousToken);
        setServerError("This account does not have admin access.");
        return;
      }

      dispatch(setAuthSession(user));
      signedIn = true;
    } catch (err) {
      restoreAccessToken(previousToken);
      console.error("Admin login error:", err.response?.data);
      setServerError("We couldn't sign you in. Please try again.");
    } finally {
      if (!signedIn) setLoading(false);
    }
  };

  if (status === "checking") return <ScreenLoader label="Checking your session" />;
  if (isAuthenticated && isAdminRole(role)) {
    return <Navigate to="/admin/bid-requests" replace />;
  }

  return (
    <>
    {loading && <ScreenLoader label="Signing in" />}
    <div className="loginBlockContainer">
      <div className="loginForm">
        <div className="loginTitle">
          <h1>Login to your account</h1>
          <p>Enter your details to login.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <Input
              label="User Name"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              error={errors.username}
            />
          </div>

          <div className="form-group">
            <div className="password-input">
              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
              />

              <button
                type="button"
                className="password-eye"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <IconEyeOff size={20} />
                ) : (
                  <IconEye size={20} />
                )}
              </button>
            </div>
          </div>

          <div className="form-group forgot-password">
            <a href="#">Forgot Password?</a>
          </div>

          {serverError && (
            <div className="login-server-error">{serverError}</div>
          )}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? "Logging in..." : "Login →"}
          </button>
        </form>
      </div>
    </div>
    </>
  );
};

export default AdminLogin;
