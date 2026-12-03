import React, { forwardRef, useEffect, useId, useRef, useState } from "react";
import Text from "../text/Text.jsx";
import "./ProgressRing.css";

const ProgressRing = forwardRef(
  (
    {
      label = "",
      progress = 0,
      size = 150,
      strokeWidth = 10,
      primaryColor = "#00f2fe",
      secondaryColor = "#a855f7",
      textColor = "",
      labelColor = "",
      fontSize = 28,
      showValue = true,
      animate = true,
      duration = 1200,
      bgColor = "",
      bgTransparency = 0,
      gap = 14,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedProgress = Math.min(100, Math.max(0, Number(progress) || 0));
    const clampedSize = Math.min(320, Math.max(48, Number(size) || 150));
    const clampedStrokeWidth = Math.min(
      32,
      Math.max(2, Math.min(Number(strokeWidth) || 10, clampedSize / 2))
    );
    const clampedFontSize = Math.min(96, Math.max(10, Number(fontSize) || 28));
    const clampedDuration = Math.min(3000, Math.max(200, Number(duration) || 1200));
    const clampedTransparency = Math.min(100, Math.max(0, Number(bgTransparency) || 0));
    const alpha = 1 - clampedTransparency / 100;
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const [displayedProgress, setDisplayedProgress] = useState(
      animate ? 0 : clampedProgress
    );
    const fromRef = useRef(animate ? 0 : clampedProgress);

    useEffect(() => {
      const reducedMotion =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!animate || reducedMotion) {
        fromRef.current = clampedProgress;
        setDisplayedProgress(clampedProgress);
        return undefined;
      }
      const from = fromRef.current;
      const to = clampedProgress;
      if (from === to) {
        setDisplayedProgress(to);
        return undefined;
      }
      let rafId;
      const startTime = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - startTime) / clampedDuration);
        const eased = 1 - Math.pow(1 - t, 3);
        const value = from + (to - from) * eased;
        fromRef.current = value;
        setDisplayedProgress(value);
        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        }
      };
      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }, [clampedProgress, animate, clampedDuration]);

    const radius = (clampedSize - clampedStrokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (displayedProgress / 100) * circumference;

    const rawId = useId();
    const gradientId = `progressring-grad-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;

    const ringStyle = {
      "--progressring-primary": primaryColor || "#00f2fe",
      "--progressring-secondary": secondaryColor || "#a855f7",
      "--progressring-gap": `${clampedGap}px`,
      "--progressring-bg-alpha": alpha,
      ...(textColor ? { "--progressring-text-color": textColor } : {}),
      ...(labelColor ? { "--progressring-label-color": labelColor } : {}),
      ...(bgColor ? { "--progressring-bg-color": bgColor } : {}),
      ...style,
    };

    const combinedClasses = [
      "progressring",
      bgColor ? "progressring--has-bg" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div
        ref={ref}
        className={combinedClasses}
        style={ringStyle}
        role="progressbar"
        aria-valuenow={Math.round(clampedProgress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || undefined}
        {...props}
      >
        {label ? (
          <Text
            as="p"
            size="sm"
            align="center"
            className="progressring__label"
            textColor={labelColor || undefined}
          >
            {label}
          </Text>
        ) : null}
        <div
          className="progressring__container"
          style={{ width: clampedSize, height: clampedSize }}
        >
          <svg
            className="progressring__svg"
            width={clampedSize}
            height={clampedSize}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={primaryColor || "#00f2fe"} />
                <stop offset="100%" stopColor={secondaryColor || "#a855f7"} />
              </linearGradient>
            </defs>
            <circle
              className="progressring__track"
              cx={clampedSize / 2}
              cy={clampedSize / 2}
              r={radius}
              strokeWidth={clampedStrokeWidth}
            />
            <circle
              className="progressring__bar"
              cx={clampedSize / 2}
              cy={clampedSize / 2}
              r={radius}
              strokeWidth={clampedStrokeWidth}
              stroke={`url(#${gradientId})`}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          {showValue ? (
            <div className="progressring__center">
              <Text
                as="span"
                bold
                fontSize={clampedFontSize}
                className="progressring__value"
                textColor={textColor || undefined}
              >
                {`${Math.round(displayedProgress)}%`}
              </Text>
            </div>
          ) : null}
        </div>
      </div>
    );
  }
);

ProgressRing.displayName = "ProgressRing";

export default ProgressRing;
