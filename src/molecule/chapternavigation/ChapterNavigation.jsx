import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import "./ChapterNavigation.css";

const ChapterNavigation = forwardRef(
  (
    {
      hasPrev = true,
      hasNext = true,
      onPrev,
      onNext,
      onHome,
      onOpenList,
      prevText = "Prev",
      nextText = "Next",
      homeText = "Home",
      chapterText = "Chapter",
      prevIcon = null,
      nextIcon = null,
      homeIcon = null,
      chapterIcon = null,
      disabled = false,
      bgColor = "",
      radius = 999,
      buttonProps = {},
      centerButtonProps = {},
      dividerProps = {},
      gap = 8,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(32, Math.max(0, Number(gap) || 0));
    const clampedRadius = Math.min(999, Math.max(0, Number(radius) || 0));

    const navigationStyle = {
      "--chapternav-gap": `${clampedGap}px`,
      "--chapternav-radius": `${clampedRadius}px`,
      ...(bgColor ? { "--chapternav-bg-color": bgColor } : {}),
      ...style,
    };

    const combinedClasses = ["chapternav", className].filter(Boolean).join(" ");

    return (
      <nav ref={ref} className={combinedClasses} style={navigationStyle} {...props}>
        {hasPrev ? (
          <Button disabled={disabled} onClick={onPrev} leftIcon={prevIcon} {...buttonProps}>
            {prevText}
          </Button>
        ) : (
          <Button disabled={disabled} onClick={onHome} leftIcon={homeIcon} {...buttonProps}>
            {homeText}
          </Button>
        )}
        <div className="chapternav__divider">
          <Divider orientation="vertical" variant="solid" thickness={1} {...dividerProps} />
        </div>
        <Button disabled={disabled} onClick={onOpenList} leftIcon={chapterIcon} {...centerButtonProps}>
          {chapterText}
        </Button>
        <div className="chapternav__divider">
          <Divider orientation="vertical" variant="solid" thickness={1} {...dividerProps} />
        </div>
        {hasNext ? (
          <Button disabled={disabled} onClick={onNext} rightIcon={nextIcon} {...buttonProps}>
            {nextText}
          </Button>
        ) : (
          <Button disabled={disabled} onClick={onHome} rightIcon={homeIcon} {...buttonProps}>
            {homeText}
          </Button>
        )}
      </nav>
    );
  }
);

ChapterNavigation.displayName = "ChapterNavigation";

export default ChapterNavigation;
