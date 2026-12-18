import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";

import AuthPage from "../pages/AuthPage";
import Captcha from "./Captcha";
import OtpVerification from "./OtpVerification";

import { Input } from "../../../components/inputs/InputField";
import { IconEye } from "../../../components/common/IconEye";
import ScreenLoader from "../../../components/common/ScreenLoader";
import {
  getAllCountries,
  registerUser,
  resendRegistrationOtp,
  verifyRegistrationEmail,
} from "../../../api/apiServices";

import registrationImage from "../../../assets/images/register-image.png";

const emptyForm = {
  firstName: "",
  lastName: "",
  countryId: "",
  countryName: "",
  contact: "",
  email: "",
  password: "",
  security: "",
  terms: false,
};

const fallbackCountries = [
  { cid: 8, name: "INDIA", isdCode: "+91" },
  { cid: 1, name: "JAPAN", isdCode: "+81" },
  { cid: 2, name: "RUSSIA", isdCode: "+7" },
];

const apiMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const Register = () => {
  const navigate = useNavigate();
  const { isAuthenticated, status } = useSelector((state) => state.auth);
  const captchaRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [verificationStep, setVerificationStep] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState(emptyForm);
  const [countries, setCountries] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getAllCountries()
      .then((response) => {
        if (!active) return;
        const list = Array.isArray(response.data?.data) ? response.data.data : [];
        if (response.data?.isSuccess && list.length > 0) {
          setCountries(list);
          return;
        }
        setCountries(fallbackCountries);
      })
      .catch(() => {
        if (!active) return;
        setCountries(fallbackCountries);
      })
      .finally(() => {
        if (active) setCountriesLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    if (name === "countryId") {
      const selectedCountry = countries.find(
        (country) => String(country.cid) === String(value)
      );
      setFormData((prev) => ({
        ...prev,
        countryId: selectedCountry ? selectedCountry.cid : "",
        countryName: selectedCountry?.name || "",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }

    setErrors((prev) => ({ ...prev, [name]: "" }));
    setFormError("");
  };

  useEffect(() => {
    if (Object.keys(errors).length === 0 && !formError) return undefined;

    const timeoutId = window.setTimeout(() => {
      setErrors({});
      setFormError("");
    }, 5000);

    return () => window.clearTimeout(timeoutId);
  }, [errors, formError]);

  const handleOtpResend = async () => {
    setLoading(true);
    setFormError("");
    setSuccessMessage("");

    try {
      const response = await resendRegistrationOtp(formData.email.trim());
      if (response.data?.isSuccess) {
        Swal.fire({
          icon: "success",
          title: "OTP Resent",
          text: "A new verification code has been sent to your email address.",
          confirmButtonColor: "#2AAA31",
        });
        setSuccessMessage(response.data?.message || "A new OTP has been sent to your email.");
        setVerificationStep(true);
        return;
      }

      const message = response.data?.message || "Failed to resend OTP. Please try again.";
      setFormError(message);
      throw new Error(message);
    } catch (error) {
      const message = error?.response
        ? apiMessage(error, "Failed to resend OTP. Please try again.")
        : (error?.message || "Failed to resend OTP. Please try again.");
      setFormError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    console.log("form data", formData);
    setLoading(true);
    setErrors({});
    setFormError("");
    setSuccessMessage("");

    const nextErrors = {};
    if (!formData.firstName.trim()) nextErrors.firstName = "Please enter your first name.";
    // if (!formData.lastName.trim()) nextErrors.lastName = "Please enter your last name.";
    if (!formData.countryId) nextErrors.countryId = "Please select your country.";
    if (!formData.contact.trim()) nextErrors.contact = "Please enter your contact number.";
    if (!formData.email.trim()) nextErrors.email = "Please enter your email address.";
    else if (!isValidEmail(formData.email.trim())) nextErrors.email = "Please enter a valid email address.";
    if (!formData.password) nextErrors.password = "Please enter a password.";
    else if (formData.password.length < 4) nextErrors.password = "Password must be at least 4 characters.";
    if (!formData.terms) nextErrors.terms = "Please agree to the terms and conditions.";

    const captcha = captchaRef.current?.validate(formData.security);
    if (captcha && !captcha.isValid) nextErrors.security = captcha.message;

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setLoading(false);
      return;
    }

    try {
      const response = await registerUser({
        fname: formData.firstName.trim(),
        lname: formData.lastName.trim(),
        countryId: formData.countryId,
        countryName: formData.countryName,
        cityName: "",
        contactNo: formData.contact.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      const data = response?.data;

      if (data?.isSuccess) {
        setSuccessMessage(data.message || "");
      }
      if (data?.isSuccess && data.data?.isEmailExists === false) {
        setVerificationStep(true);
      }
      if (data?.isSuccess && data.data?.isEmailExists === true && data.data?.is_EmailVerified === false) {
        await handleOtpResend();
      }
      if (data?.isSuccess && data.data?.isEmailExists === true && data.data?.is_EmailVerified === true) {
        Swal.fire({
          icon: "info",
          title: "Info",
          text: "Email is already registered and verified. Please login.",
          confirmButtonColor: "#2AAA31",
        });
        navigate("/login");
      }
      if (!data?.isSuccess) {
        captchaRef.current?.refresh();
        setFormError(data?.message || "Something went wrong. Please try again.");
      }
    } catch (error) {
      captchaRef.current?.refresh();
      setFormError(apiMessage(error, error?.message || "Something went wrong. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (otp) => {
    setLoading(true);
    setFormError("");
    setSuccessMessage("");

    try {
      const response = await verifyRegistrationEmail(otp, formData.email.trim());
      const data = response?.data;

      if (data?.isSuccess) {
        Swal.fire({
          icon: "success",
          title: "Email Verified",
          text: "Your email has been successfully verified. You can now log in.",
          confirmButtonColor: "#2AAA31",
        });
        navigate("/login");
        return;
      }

      const message = data?.message || "Failed to verify OTP. Please try again.";
      setFormError(message);
      Swal.fire({
        icon: "error",
        title: "OTP Verification Failed",
        text: message,
      });
      throw new Error(message);
    } catch (error) {
      const message = error?.response
        ? apiMessage(error, "Failed to verify OTP. Please try again.")
        : (error?.message || "Failed to verify OTP. Please try again.");
      setFormError(message);
      if (error?.response) {
        Swal.fire({
          icon: "error",
          title: "OTP Verification Failed",
          text: message,
        });
      }
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  if (status === "checking") return null;
  if (isAuthenticated) return <Navigate to="/product-list" replace />;

  if (verificationStep) {
    return (
      <AuthPage image={registrationImage} title="Verify your email" type="register" hideHeading>
        {successMessage && <p className="auth-success-message">{successMessage}</p>}
        {formError && <div className="auth-error-message">{formError}</div>}
        <OtpVerification
          email={formData.email.trim()}
          loading={loading}
          onVerify={handleOtpVerify}
          onResend={handleOtpResend}
        />
      </AuthPage>
    );
  }

  return (
    <>
      {loading && <ScreenLoader label="Creating account" />}
      <AuthPage image={registrationImage} title="REGISTER" type="register">
        <form onSubmit={handleSubmit}>
          {formError && <div className="auth-error-message">{formError}</div>}
          {successMessage && <p className="auth-success-message">{successMessage}</p>}

          <div className="auth-fields-grid">
            <Input
              label="First Name"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              error={errors.firstName}
            />
            <Input
              label="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              error={errors.lastName}
            />
          </div>

          <div className="auth-fields-grid">
            <div className={`auth-form-group ${errors.countryId ? "has-error" : ""}`}>
              <label htmlFor="countryId">Country</label>
              <select
                id="countryId"
                name="countryId"
                value={formData.countryId}
                onChange={handleChange}
                aria-invalid={Boolean(errors.countryId)}
                disabled={countriesLoading || countries.length === 0}
              >
                <option value="">
                  {countriesLoading ? "Loading countries..." : "Select country"}
                </option>
                {countries.map((country) => (
                  <option key={country.cid} value={country.cid}>
                    {country.name}
                  </option>
                ))}
              </select>
              {errors.countryId && (
                <span className="auth-field-error">{errors.countryId}</span>
              )}
            </div>
            <Input
              label="Contact Number"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              error={errors.contact}
            />
          </div>

          <div className="auth-fields-grid">
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
            />
            <div className="auth-form-group">
              <label htmlFor="password">Password</label>
              <div className="auth-password">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.password)}
                />
                <IconEye showPassword={showPassword} setShowPassword={setShowPassword} />
              </div>
              {errors.password && <span className="auth-field-error">{errors.password}</span>}
            </div>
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

          <div className={errors.terms ? "auth-error-field" : ""}>
            <label className="auth-terms">
              <input
                type="checkbox"
                name="terms"
                checked={formData.terms}
                onChange={handleChange}
              />
              <span>I agree to the terms and conditions.</span>
            </label>
            {errors.terms && <span className="auth-field-error">{errors.terms}</span>}
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? <span className="auth-spinner" /> : "Register Now"}
          </button>

          <p className="auth-link-text">
            Already have an account? <Link to="/login">Login Now</Link>
          </p>
        </form>
      </AuthPage>
    </>
  );
};

export default Register;
