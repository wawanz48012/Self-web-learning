import React, { forwardRef } from "react";
import "./Button.css";

const Button = forwardRef(
  (
    {
      children,
      type = "button",
      variant = "primary",
      size = "md",
      shape = "rectangle",
      radius = 8,
      bgColor = "",
      bgTransparency = 0,
      textColor = "",
      borderColor = "",
      borderWidth = 1,
      fontSize = null,
      iconSvg = "",
      iconAlt = "",
      leftIcon = null,
      rightIcon = null,
      isLoading = false,
      disabled = false,
      fullWidth = false,
      className = "",
      style = {},
      onClick,
      ...props
    },
    ref
  ) => {
    const alpha = 1 - Math.min(100, Math.max(0, bgTransparency)) / 100;

    const buttonStyle = {
      "--button-radius": `${radius}px`,
      "--button-border-width": `${Math.min(8, Math.max(0, Number(borderWidth) || 0))}px`,
      ...(borderColor ? { "--button-border-color": borderColor } : {}),
      "--button-bg-alpha": alpha,
      ...(bgColor ? { "--button-bg-color": bgColor, "--button-bg-hover": `color-mix(in srgb, ${bgColor} 85%, #000000)` } : {}),
      ...(textColor ? { "--button-text-color": textColor } : {}),
      ...(fontSize ? { "--button-font-size": `${fontSize}px` } : {}),
      ...style,
    };

    const combinedClasses = [
      "button",
      `button--${variant}`,
      `button--${size}`,
      `button--shape-${shape}`,
      fullWidth ? "button--full" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        onClick={onClick}
        className={combinedClasses}
        style={buttonStyle}
        aria-busy={isLoading}
        {...props}
      >
        {isLoading && (
          <svg className="button__spinner" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
            <path fill="currentColor" opacity="0.75" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        )}
        {!isLoading && iconSvg && (
          <img className="button__icon-img" src={iconSvg} alt={iconAlt} />
        )}
        {!isLoading && !iconSvg && leftIcon && (
          <span className="button__icon">{leftIcon}</span>
        )}
        {children && <span>{children}</span>}
        {!isLoading && rightIcon && (
          <span className="button__icon">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
