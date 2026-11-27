import React, { forwardRef, useId } from "react";
import "./Divider.css";

const PATTERNS = ["straight", "organic", "geometric", "circuit"];
const VARIANTS = ["solid", "dashed", "dotted", "gradient", "ornament"];

const buildPoints = (pattern) => {
  if (pattern === "organic") {
    const points = [];
    for (let x = 0; x <= 100; x += 5) {
      const y = 12 + 6 * Math.sin((x / 100) * Math.PI * 4);
      points.push([x, Number(y.toFixed(2))]);
    }
    return points;
  }
  if (pattern === "geometric") {
    const points = [];
    for (let x = 0; x <= 100; x += 10) {
      points.push([x, (x / 10) % 2 === 0 ? 6 : 18]);
    }
    return points;
  }
  if (pattern === "circuit") {
    return [
      [0, 8],
      [25, 8],
      [35, 16],
      [60, 16],
      [70, 8],
      [100, 8],
    ];
  }
  return [
    [0, 12],
    [100, 12],
  ];
};

const toPath = (points, vertical) =>
  points
    .map(([x, y], index) => {
      const px = vertical ? y : x;
      const py = vertical ? x : y;
      return `${index === 0 ? "M" : "L"} ${px} ${py}`;
    })
    .join(" ");

const Divider = forwardRef(
  (
    {
      pattern = "straight",
      variant = "solid",
      thickness = 2,
      color = "",
      neonStyle = false,
      showNodes = false,
      orientation = "horizontal",
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const gradientId = useId().replace(/:/g, "");
    const validPattern = PATTERNS.includes(pattern) ? pattern : "straight";
    const validVariant = VARIANTS.includes(variant) ? variant : "solid";
    const vertical = orientation === "vertical";
    const clampedThickness = Math.min(8, Math.max(1, Number(thickness) || 2));
    const effectivePattern = validVariant === "ornament" ? "straight" : validPattern;
    const points = buildPoints(effectivePattern);
    const dashArray =
      validVariant === "dashed" ? "6 4" : validVariant === "dotted" ? "0.1 6" : undefined;
    const strokeColor = validVariant === "gradient" ? `url(#${gradientId})` : "currentColor";

    const dividerStyle = {
      "--divider-thickness": `${clampedThickness}px`,
      ...(color ? { "--divider-color": color } : {}),
      ...style,
    };

    const combinedClasses = [
      "divider",
      vertical ? "divider--vertical" : "divider--horizontal",
      neonStyle ? "divider--neon" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={dividerStyle} role="separator" {...props}>
        <svg
          className="divider__svg"
          viewBox={vertical ? "0 0 24 100" : "0 0 100 24"}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={gradientId}
              x1="0"
              y1="0"
              x2={vertical ? "0" : "1"}
              y2={vertical ? "1" : "0"}
            >
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="50%" stopColor="currentColor" stopOpacity="1" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {validVariant === "ornament" ? (
            <>
              <path
                d={toPath(
                  [
                    [0, 12],
                    [40, 12],
                  ],
                  vertical
                )}
                fill="none"
                stroke={strokeColor}
                strokeWidth={clampedThickness}
                strokeLinecap="round"
              />
              <path
                d={toPath(
                  [
                    [60, 12],
                    [100, 12],
                  ],
                  vertical
                )}
                fill="none"
                stroke={strokeColor}
                strokeWidth={clampedThickness}
                strokeLinecap="round"
              />
              <circle cx={vertical ? 12 : 40} cy={vertical ? 40 : 12} r="1.6" fill="currentColor" />
              <circle cx={vertical ? 12 : 60} cy={vertical ? 60 : 12} r="1.6" fill="currentColor" />
              <polygon
                points={
                  vertical ? "12,44 18,50 12,56 6,50" : "50,6 56,12 50,18 44,12"
                }
                fill="currentColor"
              />
            </>
          ) : (
            <>
              <path
                d={toPath(points, vertical)}
                fill="none"
                stroke={strokeColor}
                strokeWidth={clampedThickness}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={dashArray}
              />
              {showNodes
                ? points
                    .slice(1, -1)
                    .map(([x, y], index) => (
                      <circle
                        key={index}
                        cx={vertical ? y : x}
                        cy={vertical ? x : y}
                        r="2"
                        fill="#ffffff"
                        stroke="currentColor"
                        strokeWidth="0.8"
                      />
                    ))
                : null}
            </>
          )}
        </svg>
      </div>
    );
  }
);

Divider.displayName = "Divider";

export default Divider;
