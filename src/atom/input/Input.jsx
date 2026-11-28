import React, { forwardRef, useEffect, useRef } from "react";
import "./Input.css";

const Input = forwardRef(
  (
    {
      multiline = false,
      type = "text",
      placeholder = "",
      rows = 4,
      resize = "vertical",
      autoResize = false,
      maxLength = null,
      showCount = false,
      size = "md",
      state = "default",
      fullWidth = false,
      disabled = false,
      value = "",
      onChange,
      bgColor = "",
      bgTransparency = 0,
      textColor = "",
      placeholderColor = "",
      borderColor = "",
      borderWidth = 1,
      radius = 8,
      fontSize = null,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const textareaRef = useRef(null);

    const alpha = 1 - Math.min(100, Math.max(0, bgTransparency)) / 100;
    const lockedSingleLine = type === "password" || type === "number";
    const effectiveMultiline = multiline && !lockedSingleLine;
    const effectiveResize = autoResize ? "none" : resize;
    const clampedRows = Math.min(12, Math.max(2, rows));
    const characterCount = value ? String(value).length : 0;
    const showCharacterCount = showCount && maxLength;

    const inputStyle = {
      "--input-radius": `${radius}px`,
      "--input-bg-alpha": alpha,
      ...(bgColor ? { "--input-bg-color": bgColor } : {}),
      ...(textColor ? { "--input-text-color": textColor } : {}),
      ...(placeholderColor
        ? { "--input-placeholder-color": placeholderColor }
        : {}),
      "--input-border-width": `${Math.min(8, Math.max(0, Number(borderWidth) || 0))}px`,
      ...(borderColor ? { "--input-border-color": borderColor } : {}),
      ...(fontSize ? { "--input-font-size": `${fontSize}px` } : {}),
      ...style,
    };

    const wrapperClasses = ["input-wrap", fullWidth ? "input-wrap--full" : ""]
      .filter(Boolean)
      .join(" ");

    const fieldClasses = [
      "input",
      `input--${size}`,
      `input--${state}`,
      effectiveMultiline && autoResize ? "input--auto" : "",
      effectiveMultiline && !autoResize
        ? `input--resize-${effectiveResize}`
        : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const setTextareaRef = (node) => {
      textareaRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref && typeof ref === "object") {
        ref.current = node;
      }
    };

    useEffect(() => {
      if (!effectiveMultiline || !autoResize || !textareaRef.current) {
        return;
      }
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }, [value, effectiveMultiline, autoResize]);

    return (
      <div className={wrapperClasses}>
        {effectiveMultiline ? (
          <textarea
            ref={setTextareaRef}
            rows={clampedRows}
            placeholder={placeholder}
            maxLength={maxLength || undefined}
            disabled={disabled}
            value={value}
            onChange={onChange}
            className={fieldClasses}
            style={inputStyle}
            {...props}
          />
        ) : (
          <input
            ref={ref}
            type={type}
            placeholder={placeholder}
            maxLength={maxLength || undefined}
            disabled={disabled}
            value={value}
            onChange={onChange}
            className={fieldClasses}
            style={inputStyle}
            {...props}
          />
        )}
        {showCharacterCount && (
          <span
            className={
              characterCount >= maxLength
                ? "input__count input__count--limit"
                : "input__count"
            }
          >
            {characterCount}/{maxLength}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
