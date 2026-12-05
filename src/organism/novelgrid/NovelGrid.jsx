import React, { forwardRef } from "react";
import Text from "../../atom/text/Text.jsx";
import NovelPreview from "../../molecule/novelpreview/NovelPreview.jsx";
import EmptyState from "../emptystate/EmptyState.jsx";
import LoadingState from "../loadingstate/LoadingState.jsx";
import "./NovelGrid.css";

const NovelGrid = forwardRef(
  (
    {
      title = "",
      novels = [],
      columns = 3,
      isLoading = false,
      loadingCount = 6,
      pagination = null,
      onNovelClick,
      emptyTitle = "Belum ada novel",
      emptyDescription = "",
      titleProps = {},
      novelProps = {},
      emptyProps = {},
      loadingProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedColumns = Math.min(6, Math.max(2, Number(columns) || 3));
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const gridStyle = {
      "--novelgrid-columns": clampedColumns,
      "--novelgrid-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["novelgrid", className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={gridStyle} {...props}>
        {title ? <Text as="h2" size="lg" bold={true} content={title} {...titleProps} /> : null}
        {isLoading ? (
          <LoadingState variant="grid" count={loadingCount} {...loadingProps} />
        ) : novels.length > 0 ? (
          <div className="novelgrid__grid">
            {novels.map((novel, index) => (
              <NovelPreview
                key={index}
                layout="card"
                coverSrc={novel.coverSrc}
                title={novel.title}
                chapterInfo={novel.chapterInfo}
                badges={novel.badges}
                onClick={onNovelClick ? () => onNovelClick(novel) : undefined}
                {...novelProps}
                photoProps={{ ...(novelProps.photoProps || {}), ...(index === 0 ? { loading: "eager", fetchPriority: "high" } : {}) }}
              />
            ))}
          </div>
        ) : (
          <EmptyState title={emptyTitle} description={emptyDescription} {...emptyProps} />
        )}
        {pagination}
      </section>
    );
  }
);

NovelGrid.displayName = "NovelGrid";

export default NovelGrid;
