import React, { forwardRef } from "react";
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

    const handleSubmit = () => {
      if (onSubmit) {
        onSubmit({ username, password });
      }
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
        <FormField
          label="Username"
          placeholder="Masukkan username"
          value={username}
          onChange={onUsernameChange}
          error={usernameError}
          disabled={disabled}
          {...usernameProps}
        />
        <PasswordField
          label="Password"
          placeholder="Masukkan password"
          value={password}
          onChange={onPasswordChange}
          onEnter={handleSubmit}
          error={passwordError}
          disabled={disabled}
          showIcon={showIcon}
          hideIcon={hideIcon}
          {...passwordProps}
        />
        {errorText ? <Text as="span" size="sm" content={errorText} {...errorProps} /> : null}
        <Button fullWidth={true} disabled={disabled} isLoading={isLoading} onClick={handleSubmit} {...buttonProps}>
          {submitText}
        </Button>
        <div className="login__register">
          <Text as="span" size="sm" content={registerHint} />
          <Button size="sm" bgTransparency={100} onClick={onRegister} {...registerProps}>
            {registerText}
          </Button>
        </div>
      </section>
    );
  }
);

Login.displayName = "Login";

export default Login;
