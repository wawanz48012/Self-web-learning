import React, { forwardRef, Children } from "react";
import Text from "../../atom/text/Text.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import Skeleton from "../../atom/skeleton/Skeleton.jsx";
import "./SearchResults.css";

const SearchResults = forwardRef(
  (
    {
      isOpen = true,
      headerText = "",
      isLoading = false,
      loadingCount = 3,
      skeletonTheme = "dark",
      emptyText = "Tidak ada hasil",
      children,
      bgColor = "",
      borderColor = "",
      radius = 12,
      headerProps = {},
      emptyProps = {},
      skeletonProps = {},
      dividerProps = {},
      gap = 12,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    if (!isOpen) {
      return null;
    }

    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const clampedRadius = Math.min(48, Math.max(0, Number(radius) || 0));
    const clampedLoadingCount = Math.min(10, Math.max(1, Number(loadingCount) || 3));
    const rows = Children.toArray(children);

    const panelStyle = {
      "--searchresults-gap": `${clampedGap}px`,
      "--searchresults-radius": `${clampedRadius}px`,
      ...(bgColor ? { "--searchresults-bg-color": bgColor } : {}),
      ...(borderColor ? { "--searchresults-border-color": borderColor } : {}),
      ...style,
    };

    const combinedClasses = ["searchresults", className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={panelStyle} {...props}>
        {headerText ? <Text as="span" size="sm" bold={true} content={headerText} {...headerProps} /> : null}
        {isLoading ? (
          <div className="searchresults__list">
            {Array.from({ length: clampedLoadingCount }).map((_, index) => (
              <Skeleton key={index} shape="text" lines={2} theme={skeletonTheme} {...skeletonProps} />
            ))}
          </div>
        ) : rows.length > 0 ? (
          <div className="searchresults__list">
            {rows.map((row, index) => (
              <React.Fragment key={index}>
                {index > 0 ? <Divider variant="solid" thickness={1} {...dividerProps} /> : null}
                {row}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <Text as="span" size="md" content={emptyText} {...emptyProps} />
        )}
      </section>
    );
  }
);

SearchResults.displayName = "SearchResults";

export default SearchResults;
