import React, { forwardRef } from "react";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Text from "../../atom/text/Text.jsx";
import Badge from "../../atom/badge/Badge.jsx";
import Button from "../../atom/button/Button.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import "./NovelHeader.css";

const NovelHeader = forwardRef(
  (
    {
      coverSrc = "",
      title = "",
      badges = [],
      chapterText = "",
      updateText = "",
      synopsisTitle = "Sinopsis",
      synopsis = "",
      synopsisSegments = [],
      showOfflineSave = false,
      isSavedOffline = false,
      offlineSaveText = "Simpan Offline",
      offlineSavedText = "Tersimpan Offline",
      onOfflineSave,
      photoProps = {},
      titleProps = {},
      badgeProps = {},
      infoProps = {},
      synopsisTitleProps = {},
      synopsisProps = {},
      buttonProps = {},
      dividerProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const headerStyle = {
      "--novelheader-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["novelheader", className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={headerStyle} {...props}>
        <div className="novelheader__top">
          <div className="novelheader__cover">
            <PhotoPlace src={coverSrc} alt={title} shape="rectangle" ratio="2x3" loading="eager" fetchPriority="high" {...photoProps} />
          </div>
          <div className="novelheader__info">
            <Text as="h1" size="xl" bold={true} content={title} {...titleProps} />
            {badges.length > 0 ? (
              <div className="novelheader__badges">
                {badges.map((badge, index) => {
                  const badgeItem = typeof badge === "string" ? { text: badge } : badge;
                  const { text: badgeText, ...badgeRest } = badgeItem;
                  return (
                    <Badge key={index} {...badgeProps} {...badgeRest}>
                      {badgeText}
                    </Badge>
                  );
                })}
              </div>
            ) : null}
            {chapterText ? <Text as="span" size="sm" content={chapterText} {...infoProps} /> : null}
            {updateText ? <Text as="span" size="sm" content={updateText} {...infoProps} /> : null}
            {showOfflineSave ? (
              <Button onClick={onOfflineSave} {...buttonProps}>
                {isSavedOffline ? offlineSavedText : offlineSaveText}
              </Button>
            ) : null}
          </div>
        </div>
        <Divider variant="solid" thickness={1} {...dividerProps} />
        <div className="novelheader__synopsis">
          <Text as="h3" size="lg" bold={true} content={synopsisTitle} {...synopsisTitleProps} />
          <Text as="p" size="md" content={synopsis} segments={synopsisSegments} {...synopsisProps} />
        </div>
      </section>
    );
  }
);

NovelHeader.displayName = "NovelHeader";

export default NovelHeader;
