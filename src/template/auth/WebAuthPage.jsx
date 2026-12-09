import React, { forwardRef, useState } from "react";
import Login from "../../organism/login/Login.jsx";
import Register from "../../organism/register/Register.jsx";
import Button from "../../atom/button/Button.jsx";
import "./WebAuthPage.css";

const readValue = (input) => (typeof input === "string" ? input : input && input.target ? input.target.value : "");

const WebAuthPage = forwardRef(
  (
    {
      mode = "login",
      logoSvg = "",
      logoAlt = "",
      logoProps = {},
      titleSecond = "",
      firstColor = "#f97316",
      secondColor = "#f9fafb",
      errorText = "",
      isLoading = false,
      onSubmit,
      onSwitchMode,
      onBack,
      backText = "← Kembali",
      bgColor = "#0b0b0f",
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const pageStyle = {
      "--webauthpage-gap": `${clampedGap}px`,
      backgroundColor: bgColor,
      ...style,
    };

    const combinedClasses = ["webauthpage", className].filter(Boolean).join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        <div className="webauthpage__card">
          {onBack ? (
            <Button size="sm" bgTransparency={100} textColor={secondColor} onClick={onBack}>
              {backText}
            </Button>
          ) : null}
          {mode === "register" ? (
            <Register
              logoSvg={logoSvg}
              logoAlt={logoAlt}
              logoProps={logoProps}
              titleFirst="Daftar "
              titleSecond={titleSecond}
              firstColor={firstColor}
              secondColor={secondColor}
              username={username}
              onUsernameChange={(input) => setUsername(readValue(input))}
              password={password}
              onPasswordChange={(input) => setPassword(readValue(input))}
              confirmPassword={confirmPassword}
              onConfirmPasswordChange={(input) => setConfirmPassword(readValue(input))}
              errorText={errorText}
              isLoading={isLoading}
              onSubmit={onSubmit}
              onLogin={onSwitchMode}
            />
          ) : (
            <Login
              logoSvg={logoSvg}
              logoAlt={logoAlt}
              logoProps={logoProps}
              titleFirst="Login "
              titleSecond={titleSecond}
              firstColor={firstColor}
              secondColor={secondColor}
              username={username}
              onUsernameChange={(input) => setUsername(readValue(input))}
              password={password}
              onPasswordChange={(input) => setPassword(readValue(input))}
              errorText={errorText}
              isLoading={isLoading}
              onSubmit={onSubmit}
              onRegister={onSwitchMode}
            />
          )}
        </div>
      </div>
    );
  }
);

WebAuthPage.displayName = "WebAuthPage";

export default WebAuthPage;
