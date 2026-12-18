import { IconEye as TablerEye, IconEyeOff } from "@tabler/icons-react";


export const IconEye = ({
  showPassword,
  setShowPassword,
}) => {
  return (
    <button
      type="button"
      className="password-eye"
      onClick={() => setShowPassword(!showPassword)}
    >
      {showPassword ? (
        <IconEyeOff size={18} />
      ) : (
        <TablerEye size={18} />
      )}
    </button>
  );
};