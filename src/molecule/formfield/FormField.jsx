import React, { forwardRef } from "react";
import Text from "../../atom/text/Text.jsx";
import Input from "../../atom/input/Input.jsx";
import "./FormField.css";

const FormField = forwardRef(
  (
    {
      label = "",
      error = "",
      helperText = "",
      required = false,
      value = "",
      onChange,
      placeholder = "",
      disabled = false,
      inputProps = {},
      labelProps = {},
      errorProps = {},
      gap = 6,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(24, Math.max(0, Number(gap) || 0));
    const hasError = error !== undefined && error !== null && String(error).length > 0;

    const formFieldStyle = {
      "--formfield-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["formfield", className].filter(Boolean).join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={formFieldStyle} {...props}>
        {label ? (
          <div className="formfield__label">
            <Text as="label" size="sm" bold={true} content={label} {...labelProps} />
            {required ? <span className="formfield__required">*</span> : null}
          </div>
        ) : null}
        <Input
          placeholder={placeholder}
          disabled={disabled}
          value={value}
          onChange={onChange}
          state={hasError ? "error" : "default"}
          fullWidth={true}
          {...inputProps}
        />
        {hasError ? (
          <Text as="span" size="sm" content={error} {...errorProps} />
        ) : helperText ? (
          <Text as="span" size="sm" content={helperText} {...errorProps} />
        ) : null}
      </div>
    );
  }
);

FormField.displayName = "FormField";

export default FormField;
