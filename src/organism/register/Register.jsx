import React, { forwardRef, useId } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import FormField from "../../molecule/formfield/FormField.jsx";
import PasswordField from "../../molecule/passwordfield/PasswordField.jsx";
import "./Register.css";

const Register = forwardRef(
  (
    {
      logoIcon = null,
      logoSvg = "",
      logoAlt = "",
      titleFirst = "Daftar ",
      titleSecond = "",
      firstColor = "",
      secondColor = "",
      username = "",
      onUsernameChange,
      usernameError = "",
      password = "",
      onPasswordChange,
      passwordError = "",
      confirmPassword = "",
      onConfirmPasswordChange,
      confirmPasswordError = "",
      errorText = "",
      onSubmit,
      isLoading = false,
      disabled = false,
      submitText = "Daftar",
      loginHint = "Sudah punya akun?",
      loginText = "Login",
      onLogin,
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
      confirmPasswordProps = {},
      buttonProps = {},
      errorProps = {},
      loginProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const clampedRadius = Math.min(64, Math.max(0, Number(radius) || 0));

    const registerStyle = {
      "--register-gap": `${clampedGap}px`,
      "--register-radius": `${clampedRadius}px`,
      ...(bgColor ? { "--register-bg-color": bgColor } : {}),
      ...(borderColor ? { "--register-border-color": borderColor } : {}),
      ...style,
    };

    const combinedClasses = ["register", className].filter(Boolean).join(" ");
    const usernameId = useId();
    const passwordId = useId();
    const confirmPasswordId = useId();

    const handleSubmit = (event) => {
      if (event) {
        event.preventDefault();
      }
      if (onSubmit) {
        onSubmit({ username, password, confirmPassword });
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
      inputProps: { id: passwordId, name: "password", autoComplete: "new-password", ...(passwordProps.inputProps || {}) },
    };

    const confirmPasswordFieldProps = {
      ...confirmPasswordProps,
      labelProps: { textColor: secondColor, htmlFor: confirmPasswordId, ...(confirmPasswordProps.labelProps || {}) },
      inputProps: { id: confirmPasswordId, name: "confirmPassword", autoComplete: "new-password", ...(confirmPasswordProps.inputProps || {}) },
    };

    return (
      <section ref={ref} className={combinedClasses} style={registerStyle} {...props}>
        <div className="register__head">
          <Button shape="circle" size="lg" iconSvg={logoSvg} iconAlt={logoAlt} leftIcon={logoIcon} {...logoProps} />
          <div className="register__title">
            <Text as="span" size="xl" bold={true} content={titleFirst} textColor={firstColor} {...firstTitleProps} />
            <Text as="span" size="xl" bold={true} content={titleSecond} textColor={secondColor} {...secondTitleProps} />
          </div>
        </div>
        <form className="register__form" onSubmit={handleSubmit}>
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
          <PasswordField
            label="Ulangi Password"
            placeholder="Ulangi password"
            value={confirmPassword}
            onChange={onConfirmPasswordChange}
            error={confirmPasswordError}
            disabled={disabled}
            showIcon={showIcon}
            hideIcon={hideIcon}
            {...confirmPasswordFieldProps}
          />
          {errorText ? <Text as="span" size="sm" content={errorText} {...errorProps} /> : null}
          <Button type="submit" fullWidth={true} disabled={disabled} isLoading={isLoading} {...buttonProps}>
            {submitText}
          </Button>
        </form>
        <div className="register__login">
          <Text as="span" size="sm" content={loginHint} textColor={secondColor} />
          <Button size="sm" bgTransparency={100} textColor={firstColor} onClick={onLogin} {...loginProps}>
            {loginText}
          </Button>
        </div>
      </section>
    );
  }
);

Register.displayName = "Register";

export default Register;
