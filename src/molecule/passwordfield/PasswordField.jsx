import React, { forwardRef, useState } from "react";
import Text from "../../atom/text/Text.jsx";
import Input from "../../atom/input/Input.jsx";
import Button from "../../atom/button/Button.jsx";
import "./PasswordField.css";

const PasswordField = forwardRef(
  (
    {
      label = "",
      error = "",
      helperText = "",
      required = false,
      value = "",
      onChange,
      onEnter,
      placeholder = "Masukkan password",
      disabled = false,
      showIcon = null,
      hideIcon = null,
      inputProps = {},
      buttonProps = {},
      labelProps = {},
      errorProps = {},
      gap = 6,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [visible, setVisible] = useState(false);
    const clampedGap = Math.min(24, Math.max(0, Number(gap) || 0));
    const hasError = error !== undefined && error !== null && String(error).length > 0;
    const eyeIcon = visible ? hideIcon : showIcon;

    const passwordFieldStyle = {
      "--passwordfield-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["passwordfield", className].filter(Boolean).join(" ");

    const handleKeyDown = (event) => {
      if (event.key === "Enter" && onEnter) {
        onEnter(value);
      }
    };

    const handleToggleVisible = () => {
      if (!disabled) {
        setVisible((previous) => !previous);
      }
    };

    return (
      <div ref={ref} className={combinedClasses} style={passwordFieldStyle} {...props}>
        {label ? (
          <div className="passwordfield__label">
            <Text as="label" size="sm" bold={true} content={label} {...labelProps} />
            {required ? <span className="passwordfield__required">*</span> : null}
          </div>
        ) : null}
        <div className="passwordfield__row">
          <div className="passwordfield__input">
            <Input
              multiline={false}
              type={visible ? "text" : "password"}
              placeholder={placeholder}
              disabled={disabled}
              value={value}
              onChange={onChange}
              onKeyDown={handleKeyDown}
              state={hasError ? "error" : "default"}
              fullWidth={true}
              {...inputProps}
            />
          </div>
          <Button
            shape="circle"
            disabled={disabled}
            onClick={handleToggleVisible}
            leftIcon={eyeIcon}
            aria-label={visible ? "Sembunyikan password" : "Lihat password"}
            {...buttonProps}
          >
            {eyeIcon ? null : visible ? "Sembunyi" : "Lihat"}
          </Button>
        </div>
        {hasError ? (
          <Text as="span" size="sm" content={error} {...errorProps} />
        ) : helperText ? (
          <Text as="span" size="sm" content={helperText} {...errorProps} />
        ) : null}
      </div>
    );
  }
);

PasswordField.displayName = "PasswordField";

export default PasswordField;
