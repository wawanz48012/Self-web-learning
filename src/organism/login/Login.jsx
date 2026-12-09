import React, { forwardRef, useId } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import FormField from "../../molecule/formfield/FormField.jsx";
import PasswordField from "../../molecule/passwordfield/PasswordField.jsx";
import "./Login.css";

const Login = forwardRef(
  (
    {
      logoIcon = null,
      logoSvg = "",
      logoAlt = "",
      titleFirst = "Login ",
      titleSecond = "",
      firstColor = "",
      secondColor = "",
      username = "",
      onUsernameChange,
      usernameError = "",
      password = "",
      onPasswordChange,
      passwordError = "",
      errorText = "",
      onSubmit,
      isLoading = false,
      disabled = false,
      submitText = "Login",
      registerHint = "Belum punya akun?",
      registerText = "Daftar",
      onRegister,
      showIcon = null,
      hideIcon = null,
      bgColor = "",
      borderColor = "",
      radius = 14,
      logoProps = {},
      firstTitleProps = {},
      secondTitleProps = {},
      usernameProps = {},
      passwordProps = {},
      buttonProps = {},
      errorProps = {},
      registerProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const clampedRadius = Math.min(64, Math.max(0, Number(radius) || 0));

    const loginStyle = {
      "--login-gap": `${clampedGap}px`,
      "--login-radius": `${clampedRadius}px`,
      ...(bgColor ? { "--login-bg-color": bgColor } : {}),
      ...(borderColor ? { "--login-border-color": borderColor } : {}),
      ...style,
    };

    const combinedClasses = ["login", className].filter(Boolean).join(" ");
    const usernameId = useId();
    const passwordId = useId();

    const handleSubmit = (event) => {
      if (event) {
        event.preventDefault();
      }
      if (onSubmit) {
        onSubmit({ username, password });
      }
    };

    const usernameFieldProps = {
      ...usernameProps,
      labelProps: { textColor: secondColor, htmlFor: usernameId, ...(usernameProps.labelProps || {}) },
      inputProps: { id: usernameId, name: "username", autoComplete: "username", ...(usernameProps.inputProps || {}) },
    };

    const passwordFieldProps = {
      ...passwordProps,
      labelProps: { textColor: secondColor, htmlFor: passwordId, ...(passwordProps.labelProps || {}) },
      inputProps: { id: passwordId, name: "password", autoComplete: "current-password", ...(passwordProps.inputProps || {}) },
    };

    return (
      <section ref={ref} className={combinedClasses} style={loginStyle} {...props}>
        <div className="login__head">
          <Button shape="circle" size="lg" iconSvg={logoSvg} iconAlt={logoAlt} leftIcon={logoIcon} {...logoProps} />
          <div className="login__title">
            <Text as="span" size="xl" bold={true} content={titleFirst} textColor={firstColor} {...firstTitleProps} />
            <Text as="span" size="xl" bold={true} content={titleSecond} textColor={secondColor} {...secondTitleProps} />
          </div>
        </div>
        <form className="login__form" onSubmit={handleSubmit}>
          <FormField
            label="Username"
            placeholder="Masukkan username"
            value={username}
            onChange={onUsernameChange}
            error={usernameError}
            disabled={disabled}
            {...usernameFieldProps}
          />
          <PasswordField
            label="Password"
            placeholder="Masukkan password"
            value={password}
            onChange={onPasswordChange}
            error={passwordError}
            disabled={disabled}
            showIcon={showIcon}
            hideIcon={hideIcon}
            {...passwordFieldProps}
          />
          {errorText ? <Text as="span" size="sm" content={errorText} {...errorProps} /> : null}
          <Button type="submit" fullWidth={true} disabled={disabled} isLoading={isLoading} {...buttonProps}>
            {submitText}
          </Button>
        </form>
        <div className="login__register">
          <Text as="span" size="sm" content={registerHint} textColor={secondColor} />
          <Button size="sm" bgTransparency={100} textColor={firstColor} onClick={onRegister} {...registerProps}>
            {registerText}
          </Button>
        </div>
      </section>
    );
  }
);

Login.displayName = "Login";

export default Login;
