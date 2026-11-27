import React, { forwardRef } from "react";
import "./Slider.css";

const Slider = forwardRef(
  (
    {
      value = 0,
      onChange,
      min = 0,
      max = 100,
      step = 1,
      disabled = false,
      trackColor = "",
      fillColor = "",
      thumbColor = "",
      thumbSize = 18,
      trackHeight = 8,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const numericMin = Number(min) || 0;
    const numericMax = Number(max) || 100;
    const numericStep = Number(step) || 1;
    const clampedValue = Math.min(numericMax, Math.max(numericMin, Number(value) || 0));
    const fillPercent =
      numericMax > numericMin
        ? ((clampedValue - numericMin) / (numericMax - numericMin)) * 100
        : 0;
    const clampedThumbSize = Math.min(28, Math.max(12, Number(thumbSize) || 18));
    const clampedTrackHeight = Math.min(16, Math.max(4, Number(trackHeight) || 8));

    const sliderStyle = {
      "--slider-fill": `${fillPercent}%`,
      "--slider-thumb-size": `${clampedThumbSize}px`,
      "--slider-track-height": `${clampedTrackHeight}px`,
      ...(trackColor ? { "--slider-track-color": trackColor } : {}),
      ...(fillColor ? { "--slider-fill-color": fillColor } : {}),
      ...(thumbColor ? { "--slider-thumb-color": thumbColor } : {}),
      ...style,
    };

    const combinedClasses = ["slider", className].filter(Boolean).join(" ");

    return (
      <input
        ref={ref}
        type="range"
        className={combinedClasses}
        style={sliderStyle}
        value={clampedValue}
        min={numericMin}
        max={numericMax}
        step={numericStep}
        disabled={disabled}
        onChange={onChange}
        {...props}
      />
    );
  }
);

Slider.displayName = "Slider";

export default Slider;
