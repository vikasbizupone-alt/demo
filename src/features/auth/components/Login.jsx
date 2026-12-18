import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

import AuthPage from "../pages/AuthPage";

import { Input } from "../../../components/inputs/InputField";
import { IconEye } from "../../../components/common/IconEye";
import ScreenLoader from "../../../components/common/ScreenLoader";
import Captcha from "./Captcha";
import { getUserProfile, userLogin } from "../../../api/apiServices";
import { setAuthSession } from "../../../redux/authSlice";
import { toProfileUser } from "../../../utils/auth";

import loginImage from "../../../assets/images/register-image.png";

const getPostLoginPath = (location) => {
  const returnTo = location.state?.returnTo
    || new URLSearchParams(location.search).get("returnTo");
  if (!returnTo) return "/product-list";

  try {
    const destination = new URL(returnTo, window.location.origin);
    if (
      destination.origin !== window.location.origin
      || destination.pathname === "/login"
    ) {
      return "/product-list";
    }
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return "/product-list";
  }
};

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const Login = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { isAuthenticated, status } = useSelector((state) => state.auth);
  const postLoginPath = getPostLoginPath(location);
  const captchaRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    security: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
      form: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};

    const username = formData.email.trim();
    if (!username)
      newErrors.email = "Please enter your user ID or email address.";
    else if (username.includes("@") && !isValidEmail(username))
      newErrors.email = "Please enter a valid email address.";

    if (!formData.password.trim())
      newErrors.password = "Please enter your password.";

    const captcha = captchaRef.current?.validate(formData.security);
    if (!captchaRef.current) {
      newErrors.security = "Security check is unavailable. Please refresh the page.";
    } else if (!captcha.isValid) {
      newErrors.security = captcha.message;
    }

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    let signedIn = false;

    try {
      setLoading(true);

      const response = await userLogin({
        username,
        password: formData.password,
      });

      const data = response.data;
      const accessToken = data?.data?.authenticationResponse?.accessToken;

      if (!data?.isSuccess || !accessToken) {
        setErrors({
          form: "The email address or password is incorrect.",
        });
        return;
      }

      localStorage.setItem("accessToken", accessToken);

      const profileResponse = await getUserProfile(accessToken);
      const user = toProfileUser(profileResponse.data?.data);

      if (!profileResponse.data?.isSuccess || !user?.isAuthenticated) {
        setErrors({
          form: "We couldn't load your profile. Please try signing in again.",
        });
        return;
      }

      dispatch(setAuthSession(user));
      signedIn = true;
    } catch {
      setErrors({
        form: "We couldn't sign you in. Please try again.",
      });
    } finally {
      if (!signedIn) setLoading(false);
    }
  };

  if (status === "checking") return null;

  if (isAuthenticated) return <Navigate to={postLoginPath} replace />;

  return (
    <>
    {loading && <ScreenLoader label="Signing in" />}
    <AuthPage
      image={loginImage}
      title="LOGIN"
      type="login"
    >
      <form onSubmit={handleSubmit}>

        {errors.form && (
          <div className="auth-error-message">
            {errors.form}
          </div>
        )}

        <Input
          label="User ID / Email address"
          name="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
        />

        <div className={`auth-form-group ${errors.password ? "has-error" : ""}`}>
          <label htmlFor="password">Password</label>

          <div className="auth-password">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
            />

            <IconEye
              showPassword={showPassword}
              setShowPassword={setShowPassword}
            />
          </div>

          {errors.password && (
            <span className="auth-field-error">
              {errors.password}
            </span>
          )}
        </div>

        <div className="auth-security">
          <Input
            label="Enter Security"
            name="security"
            value={formData.security}
            onChange={handleChange}
            error={errors.security}
          />

          <Captcha ref={captchaRef} />
        </div>

        <button
          type="submit"
          className="auth-button"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login Now"}
        </button>

      </form>
    </AuthPage>
    </>
  );
};

export default Login;
