
export const Input = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder = "",
  required = false,
  error = "",
}) => {
  return (
    <div className={`auth-form-group ${error ? "has-error" : ""}`}>
      <label htmlFor={name}>{label}</label>

      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
      />
      {error && <span className="auth-field-error">{error}</span>}
    </div>
  );
};

