import React, { forwardRef, useState } from "react";
import "./PhotoPlace.css";

const RATIO_MAP = {
  "2x3": "2 / 3",
  "3x4": "3 / 4",
  "9x16": "9 / 16",
  "3x2": "3 / 2",
  "4x3": "4 / 3",
  "16x9": "16 / 9",
  "1x1": "1 / 1",
};

const PhotoPlace = forwardRef(
  (
    {
      src = "",
      alt = "",
      shape = "rectangle",
      ratio = "2x3",
      diameter = 48,
      radius = 8,
      objectFit = "cover",
      bgColor = "",
      fallbackColor = "",
      borderColor = "",
      borderWidth = 0,
      loading = "lazy",
      fetchPriority = "auto",
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [imgError, setImgError] = useState(false);
    const isCircle = shape === "circle";
    const aspectRatio = RATIO_MAP[ratio] || RATIO_MAP["2x3"];
    const clampedDiameter = Math.min(160, Math.max(24, Number(diameter) || 48));
    const clampedRadius = Math.min(100, Math.max(0, Number(radius) || 0));
    const fit = ["cover", "contain"].includes(objectFit) ? objectFit : "cover";
    const showFallback = !src || imgError;

    const photoStyle = {
      "--photo-aspect": aspectRatio,
      "--photo-diameter": `${clampedDiameter}px`,
      "--photo-radius": isCircle ? "50%" : `${clampedRadius}px`,
      "--photo-fit": fit,
      ...(bgColor ? { "--photo-bg-color": bgColor } : {}),
      ...(fallbackColor ? { "--photo-fallback-color": fallbackColor } : {}),
      "--photo-border-width": `${Math.min(8, Math.max(0, Number(borderWidth) || 0))}px`,
      ...(borderColor ? { "--photo-border-color": borderColor } : {}),
      ...style,
    };

    const combinedClasses = [
      "photoplace",
      isCircle ? "photoplace--circle" : "photoplace--rectangle",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={photoStyle} {...props}>
        {showFallback ? (
          <svg
            className="photoplace__fallback"
            viewBox="0 0 100 100"
            role="img"
            aria-label={alt}
            preserveAspectRatio="xMidYMid slice"
          >
            <circle cx="50" cy="36" r="17" />
            <path d="M14 100 C14 72 30 61 50 61 C70 61 86 72 86 100 Z" />
          </svg>
        ) : (
          <img
            className="photoplace__img"
            src={src}
            alt={alt}
            loading={loading === "eager" ? "eager" : "lazy"}
            fetchPriority={fetchPriority === "high" ? "high" : "auto"}
            onError={() => setImgError(true)}
          />
        )}
      </div>
    );
  }
);

PhotoPlace.displayName = "PhotoPlace";

export default PhotoPlace;
