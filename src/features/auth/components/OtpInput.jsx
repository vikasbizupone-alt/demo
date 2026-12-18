import { useRef } from "react";

const OtpInput = ({
  value,
  setValue,
  length = 4,
  disabled = false,
}) => {
  const inputRefs = useRef([]);

  const handleChange = (index, event) => {
    const input = event.target.value.replace(/\D/g, "");
    const otp = [...value];

    if (!input) {
      otp[index] = "";
      setValue(otp);
      return;
    }

    otp[index] = input[0];
    setValue(otp);

    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace") {
      if (value[index]) {
        const otp = [...value];
        otp[index] = "";
        setValue(otp);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }

    if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();

    const pastedData = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);

    if (!pastedData) return;

    const otp = Array(length).fill("");
    pastedData.split("").forEach((digit, index) => {
      otp[index] = digit;
    });
    setValue(otp);

    const focusIndex = Math.min(pastedData.length, length) - 1;
    if (focusIndex >= 0) {
      inputRefs.current[focusIndex]?.focus();
    }
  };

  return (
    <div className="otp-inputs">
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(element) => {
            inputRefs.current[index] = element;
          }}
          type="text"
          className="otp-input"
          value={value[index] || ""}
          disabled={disabled}
          maxLength={1}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={`Digit ${index + 1}`}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
        />
      ))}
    </div>
  );
};

export default OtpInput;
