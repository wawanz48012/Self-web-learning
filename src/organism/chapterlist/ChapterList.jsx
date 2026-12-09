import React, { forwardRef } from "react";
import Text from "../../atom/text/Text.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import Badge from "../../atom/badge/Badge.jsx";
import Button from "../../atom/button/Button.jsx";
import "./ChapterList.css";

const ChapterList = forwardRef(
  (
    {
      isOpen = true,
      title = "Daftar Chapter",
      coverSrc = "",
      chapters = [],
      currentValue = "",
      currentText = "Sedang dibaca",
      onSelect,
      onClose,
      closeIcon = null,
      bgColor = "",
      borderColor = "",
      activeBgColor = "",
      radius = 12,
      maxHeight = 420,
      titleProps = {},
      closeProps = {},
      itemProps = {},
      activeItemProps = {},
      timeProps = {},
      badgeProps = {},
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
    const clampedMaxHeight = Math.min(900, Math.max(160, Number(maxHeight) || 420));

    const panelStyle = {
      "--chapterlist-gap": `${clampedGap}px`,
      "--chapterlist-radius": `${clampedRadius}px`,
      "--chapterlist-max-height": `${clampedMaxHeight}px`,
      ...(bgColor ? { "--chapterlist-bg-color": bgColor } : {}),
      ...(borderColor ? { "--chapterlist-border-color": borderColor } : {}),
      ...(activeBgColor ? { "--chapterlist-active-bg-color": activeBgColor } : {}),
      ...style,
    };

    const combinedClasses = ["chapterlist", className].filter(Boolean).join(" ");

    const handleSelect = (chapter) => {
      if (onSelect) {
        onSelect(chapter.value);
      }
    };

    return (
      <section ref={ref} className={combinedClasses} style={panelStyle} {...props}>
        <div className="chapterlist__head">
          <Text as="h3" size="lg" bold={true} content={title} {...titleProps} />
          {onClose ? (
            <Button shape="circle" size="sm" leftIcon={closeIcon} onClick={onClose} aria-label="Tutup daftar chapter" {...closeProps}>
              {closeIcon ? "" : "×"}
            </Button>
          ) : null}
        </div>
        <Divider variant="solid" thickness={1} {...dividerProps} />
        <div className="chapterlist__scroll">
          {chapters.map((chapter, index) => {
            const isCurrent = chapter.value === currentValue;
            return (
              <React.Fragment key={index}>
                <button
                  type="button"
                  className={isCurrent ? "chapterlist__item chapterlist__item--active" : "chapterlist__item"}
                  onClick={() => handleSelect(chapter)}
                >
                  {coverSrc ? <img className="chapterlist__thumb" src={coverSrc} alt="" loading="lazy" /> : null}
                  <span className="chapterlist__label">
                    <Text as="span" size="md" bold={true} content={chapter.label} {...itemProps} {...(isCurrent ? activeItemProps : {})} />
                    {chapter.timeText ? <Text as="span" size="sm" content={chapter.timeText} {...timeProps} /> : null}
                    {isCurrent ? (
                      <Badge size="sm" {...badgeProps}>
                        {currentText}
                      </Badge>
                    ) : null}
                  </span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </section>
    );
  }
);

ChapterList.displayName = "ChapterList";

export default ChapterList;
