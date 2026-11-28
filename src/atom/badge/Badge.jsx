import React, { forwardRef } from "react";
import "./Badge.css";

const Badge = forwardRef(
  (
    {
      children,
      text = "",
      shape = "pill",
      size = "md",
      fontSize = null,
      bgColor = "",
      bgTransparency = 0,
      textColor = "",
      borderColor = "",
      borderWidth = 0,
      radius = 8,
      bold = false,
      showDot = false,
      dotColor = "",
      neonStyle = false,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedTransparency = Math.min(100, Math.max(0, Number(bgTransparency) || 0));
    const alpha = 1 - clampedTransparency / 100;
    const clampedFontSize =
      fontSize !== null && fontSize !== ""
        ? Math.min(32, Math.max(10, Number(fontSize) || 14))
        : null;
    const clampedRadius = Math.min(100, Math.max(0, Number(radius) || 0));
    const validShape = ["pill", "rectangle", "circle"].includes(shape) ? shape : "pill";
    const badgeRadius =
      validShape === "pill" ? "999px" : validShape === "circle" ? "50%" : `${clampedRadius}px`;

    const badgeStyle = {
      "--badge-bg-alpha": alpha,
      "--badge-radius": badgeRadius,
      "--badge-border-width": `${Math.min(8, Math.max(0, Number(borderWidth) || 0))}px`,
      ...(borderColor ? { "--badge-border-color": borderColor } : {}),
      ...(bgColor ? { "--badge-bg-color": bgColor } : {}),
      ...(textColor ? { "--badge-text-color": textColor } : {}),
      ...(dotColor ? { "--badge-dot-color": dotColor } : {}),
      ...(clampedFontSize ? { "--badge-font-size": `${clampedFontSize}px` } : {}),
      ...style,
    };

    const combinedClasses = [
      "badge",
      `badge--${size}`,
      `badge--${validShape}`,
      bold ? "badge--bold" : "",
      neonStyle ? "badge--neon" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <span ref={ref} className={combinedClasses} style={badgeStyle} {...props}>
        {showDot ? <span className="badge__dot" /> : null}
        <span className="badge__text">
          {children !== undefined && children !== null ? children : text}
        </span>
      </span>
    );
  }
);

Badge.displayName = "Badge";

export default Badge;
