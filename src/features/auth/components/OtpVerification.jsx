import { useEffect, useState } from "react";
import { IconCircleCheck, IconMailCheck, IconRefresh } from "@tabler/icons-react";
import OtpInput from "./OtpInput";

const TIMER_SECONDS = 10 * 60;
const OTP_LENGTH = 6;

const OtpVerification = ({
  email,
  onVerify,
  onResend,
  loading = false,
}) => {
  const [otp, setOtp] = useState(() => Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(TIMER_SECONDS);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const otpValue = otp.join("");

    if (seconds === 0) {
      setError("OTP has expired. Please resend the code.");
      return;
    }

    if (!otpValue) {
      setError("Please enter the verification code.");
      return;
    }

    if (otpValue.length !== OTP_LENGTH) {
      setError("OTP must be 6 digits.");
      return;
    }

    setError("");
    try {
      await onVerify(otpValue);
    } catch (verifyError) {
      setError(verifyError?.message || "Email verification failed.");
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError("");

    try {
      await onResend();
      setOtp(Array(OTP_LENGTH).fill(""));
      setSeconds(TIMER_SECONDS);
    } catch (resendError) {
      setError(resendError?.message || "Could not resend the verification code.");
    } finally {
      setResending(false);
    }
  };

  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainingSeconds = String(seconds % 60).padStart(2, "0");
  const progress = (seconds / TIMER_SECONDS) * 100;
  const radius = 23;
  const circumference = 2 * Math.PI * radius;

  return (
    <form onSubmit={handleSubmit} className="otp-verify">
      <div className="otp-verify__header">
        <span className="otp-verify__icon" aria-hidden="true">
          <IconMailCheck size={21} stroke={1.8} />
        </span>
        <h2 className="otp-verify__title">Verify your email</h2>
      </div>

      <p className="otp-verify__text">
        Enter the 6-digit verification code sent to{" "}
        <strong>{email}</strong>
      </p>

      <div className="otp-verify__timer">
        <div className="otp-verify__clock" aria-hidden="true">
          <svg width="56" height="56" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r={radius} fill="none" stroke="#E5E7EB" strokeWidth="5" />
            <circle
              cx="28"
              cy="28"
              r={radius}
              fill="none"
              stroke="#2AAA31"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress / 100)}
            />
          </svg>
          <span>{minutes}:{remainingSeconds}</span>
        </div>
        <span className="otp-verify__clock-label">Time Left</span>
      </div>

      <OtpInput
        value={otp}
        length={OTP_LENGTH}
        setValue={(value) => {
          setOtp(value);
          setError("");
        }}
        disabled={seconds === 0}
      />

      {error && <div className="otp-verify__error">{error}</div>}

      {seconds > 0 && (
        <div className="otp-verify__count">{otp.join("").length} / 6 digits entered</div>
      )}

      {seconds > 0 && (
        <button type="submit" className="otp-verify__button" disabled={loading}>
          {loading ? (
            <span className="otp-verify__spinner" />
          ) : (
            <>
              <IconCircleCheck size={20} stroke={1.8} />
              Verify Email
            </>
          )}
        </button>
      )}

      {seconds === 0 && (
        <div className="otp-verify__resend">
          <p>Didn&apos;t receive the code?</p>
          <button type="button" onClick={handleResend} disabled={resending}>
            {resending ? (
              <span className="otp-verify__spinner otp-verify__spinner--green" />
            ) : (
              <>
                <IconRefresh size={18} stroke={1.8} />
                Resend Code
              </>
            )}
          </button>
        </div>
      )}

      {seconds === 0 && (
        <div className="otp-verify__alert">
          Your verification code has expired. Please click <strong>Resend Code</strong> to receive a new OTP.
        </div>
      )}
    </form>
  );
};

export default OtpVerification;
