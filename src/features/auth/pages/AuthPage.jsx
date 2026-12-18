const AuthPage = ({
  image,
  title,
  type = "login",
  hideHeading = false,
  children,
}) => {
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-image">
          <img src={image} alt={title} />
        </div>

        <div className={`auth-form-wrapper auth-${type}`}>
          <div className="auth-form">
            {!hideHeading && (
              <>
                <h1 className="auth-title">{title}</h1>
                <div className="auth-title-line"></div>
              </>
            )}

            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;