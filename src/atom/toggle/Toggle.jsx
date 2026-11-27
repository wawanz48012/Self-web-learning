import React, { forwardRef } from "react";
import "./Toggle.css";

const Toggle = forwardRef(
  (
    {
      checked = false,
      onChange,
      disabled = false,
      onColor = "",
      offColor = "",
      thumbColor = "",
      thumbSize = 20,
      trackHeight = 24,
      neonStyle = false,
      iconOn = null,
      iconOff = null,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedThumbSize = Math.min(28, Math.max(14, Number(thumbSize) || 20));
    const clampedTrackHeight = Math.min(32, Math.max(18, Number(trackHeight) || 24));

    const toggleStyle = {
      "--toggle-thumb-size": `${clampedThumbSize}px`,
      "--toggle-track-height": `${clampedTrackHeight}px`,
      ...(onColor ? { "--toggle-on-color": onColor } : {}),
      ...(offColor ? { "--toggle-off-color": offColor } : {}),
      ...(thumbColor ? { "--toggle-thumb-color": thumbColor } : {}),
      ...style,
    };

    const combinedClasses = [
      "toggle",
      checked ? "toggle--on" : "",
      neonStyle ? "toggle--neon" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const handleClick = () => {
      if (!disabled && onChange) {
        onChange(!checked);
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        className={combinedClasses}
        style={toggleStyle}
        disabled={disabled}
        onClick={handleClick}
        {...props}
      >
        <span className="toggle__thumb">{checked ? iconOn : iconOff}</span>
      </button>
    );
  }
);

Toggle.displayName = "Toggle";

export default Toggle;
