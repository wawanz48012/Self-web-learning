import React, { forwardRef } from "react";
import Skeleton from "../../atom/skeleton/Skeleton.jsx";
import "./LoadingState.css";

const VARIANTS = ["list", "grid", "text"];

const LoadingState = forwardRef(
  (
    {
      variant = "list",
      count = 3,
      theme = "dark",
      skeletonProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const safeVariant = VARIANTS.includes(variant) ? variant : "list";
    const clampedCount = Math.min(12, Math.max(1, Number(count) || 3));
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const items = Array.from({ length: clampedCount });

    const stateStyle = {
      "--loadingstate-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["loadingstate", `loadingstate--${safeVariant}`, className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={stateStyle} {...props}>
        {items.map((_, index) => {
          if (safeVariant === "grid") {
            return (
              <div key={index} className="loadingstate__card">
                <Skeleton shape="rectangle" ratio="2x3" theme={theme} {...skeletonProps} />
                <Skeleton shape="text" lines={2} theme={theme} {...skeletonProps} />
              </div>
            );
          }
          if (safeVariant === "text") {
            return <Skeleton key={index} shape="text" lines={3} theme={theme} {...skeletonProps} />;
          }
          return (
            <div key={index} className="loadingstate__row">
              <div className="loadingstate__cover">
                <Skeleton shape="rectangle" ratio="2x3" theme={theme} {...skeletonProps} />
              </div>
              <div className="loadingstate__lines">
                <Skeleton shape="text" lines={2} theme={theme} {...skeletonProps} />
              </div>
            </div>
          );
        })}
      </section>
    );
  }
);

LoadingState.displayName = "LoadingState";

export default LoadingState;
