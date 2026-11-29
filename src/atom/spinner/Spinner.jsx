import React, { forwardRef } from "react";
import "./Spinner.css";

const Spinner = forwardRef(
  (
    {
      size = "md",
      diameter = null,
      color = "",
      durationMs = 1000,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const validSize = ["sm", "md", "lg"].includes(size) ? size : "md";
    const clampedDiameter =
      diameter !== null && diameter !== ""
        ? Math.min(96, Math.max(12, Number(diameter) || 24))
        : null;
    const clampedDuration = Math.min(3000, Math.max(400, Number(durationMs) || 1000));

    const spinnerStyle = {
      ...(color ? { "--spinner-color": color } : {}),
      ...(clampedDiameter ? { "--spinner-diameter": `${clampedDiameter}px` } : {}),
      "--spinner-duration": `${clampedDuration}ms`,
      ...style,
    };

    const combinedClasses = ["spinner", `spinner--${validSize}`, className].filter(Boolean).join(" ");

    return (
      <svg
        ref={ref}
        className={combinedClasses}
        style={spinnerStyle}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        {...props}
      >
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
        <path fill="currentColor" opacity="0.75" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
      </svg>
    );
  }
);

Spinner.displayName = "Spinner";

export default Spinner;
