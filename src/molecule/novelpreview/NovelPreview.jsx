import React, { forwardRef } from "react";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Text from "../../atom/text/Text.jsx";
import Badge from "../../atom/badge/Badge.jsx";
import "./NovelPreview.css";

const NovelPreview = forwardRef(
  (
    {
      layout = "card",
      coverSrc = "",
      title = "",
      chapterInfo = "",
      badges = [],
      onClick,
      photoProps = {},
      titleProps = {},
      infoProps = {},
      badgeProps = {},
      gap = 8,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const validLayout = layout === "row" ? "row" : "card";
    const clampedGap = Math.min(24, Math.max(0, Number(gap) || 0));

    const previewStyle = {
      "--novelpreview-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = [
      "novelpreview",
      `novelpreview--${validLayout}`,
      onClick ? "novelpreview--clickable" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const renderBadge = (badge, index) => {
      const badgeText = typeof badge === "object" ? badge.text : badge;
      const badgeItemProps = typeof badge === "object" ? badge : {};
      return (
        <Badge key={index} size="sm" {...badgeProps} {...badgeItemProps}>
          {badgeText}
        </Badge>
      );
    };

    if (validLayout === "row") {
      return (
        <article ref={ref} className={combinedClasses} style={previewStyle} onClick={onClick} {...props}>
          <div className="novelpreview__cover-row">
            <PhotoPlace src={coverSrc} alt={title} shape="rectangle" ratio="2x3" {...photoProps} />
          </div>
          <div className="novelpreview__body">
            <Text as="h3" size="md" bold={true} content={title} {...titleProps} />
            {chapterInfo ? <Text as="span" size="sm" content={chapterInfo} {...infoProps} /> : null}
          </div>
          {badges.length > 0 ? (
            <div className="novelpreview__badges-row">{badges.map(renderBadge)}</div>
          ) : null}
        </article>
      );
    }

    return (
      <article ref={ref} className={combinedClasses} style={previewStyle} onClick={onClick} {...props}>
        <div className="novelpreview__cover">
          <PhotoPlace src={coverSrc} alt={title} shape="rectangle" ratio="2x3" {...photoProps} />
          {badges.length > 0 ? (
            <div className="novelpreview__badges-overlay">{badges.map(renderBadge)}</div>
          ) : null}
        </div>
        <Text as="h3" size="md" bold={true} content={title} {...titleProps} />
        {chapterInfo ? <Text as="span" size="sm" content={chapterInfo} {...infoProps} /> : null}
      </article>
    );
  }
);

NovelPreview.displayName = "NovelPreview";

export default NovelPreview;
