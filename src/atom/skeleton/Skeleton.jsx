import React, { forwardRef } from "react";
import "./Skeleton.css";

const RATIO_MAP = {
  "2x3": "2 / 3",
  "3x4": "3 / 4",
  "9x16": "9 / 16",
  "3x2": "3 / 2",
  "4x3": "4 / 3",
  "16x9": "16 / 9",
  "1x1": "1 / 1",
};

const Skeleton = forwardRef(
  (
    {
      shape = "rectangle",
      theme = "light",
      ratio = "2x3",
      diameter = 48,
      lines = 3,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const validShape = ["rectangle", "circle", "text"].includes(shape) ? shape : "rectangle";
    const validTheme = theme === "dark" ? "dark" : "light";
    const validRatio = RATIO_MAP[ratio] ? ratio : "2x3";
    const clampedDiameter = Math.min(160, Math.max(24, Number(diameter) || 48));
    const clampedLines = Math.min(6, Math.max(1, Number(lines) || 3));

    const skeletonStyle = {
      "--skeleton-ratio": RATIO_MAP[validRatio],
      "--skeleton-diameter": `${clampedDiameter}px`,
      ...style,
    };

    const combinedClasses = [
      "skeleton",
      `skeleton--${validTheme}`,
      `skeleton--${validShape}`,
      className,
    ]
      .filter(Boolean)
      .join(" ");

    if (validShape === "text") {
      return (
        <div ref={ref} className={combinedClasses} style={skeletonStyle} aria-hidden="true" {...props}>
          {Array.from({ length: clampedLines }).map((_, index) => (
            <div
              key={index}
              className={
                index === clampedLines - 1 && clampedLines > 1
                  ? "skeleton__line skeleton__line--last"
                  : "skeleton__line"
              }
            />
          ))}
        </div>
      );
    }

    return (
      <div ref={ref} className={combinedClasses} style={skeletonStyle} aria-hidden="true" {...props} />
    );
  }
);

Skeleton.displayName = "Skeleton";

export default Skeleton;
