import React, { forwardRef, useEffect, useRef, useState } from "react";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Text from "../../atom/text/Text.jsx";
import Badge from "../../atom/badge/Badge.jsx";
import Button from "../../atom/button/Button.jsx";
import "./NovelCarousel.css";

const NovelCarousel = forwardRef(
  (
    {
      novels = [],
      onNovelClick,
      autoPlayMs = 4000,
      accentColor = "#facc15",
      surfaceColor = "#26262f",
      textColor = "#f9fafb",
      titleProps = {},
      infoProps = {},
      badgeProps = {},
      buttonProps = {},
      radius = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const touchStartX = useRef(null);
    const count = novels.length;
    const clampedRadius = Math.min(48, Math.max(0, Number(radius) || 0));
    const clampedAutoPlayMs = Math.min(15000, Math.max(2000, Number(autoPlayMs) || 4000));

    useEffect(() => {
      if (activeIndex >= count) {
        setActiveIndex(0);
      }
    }, [count, activeIndex]);

    useEffect(() => {
      if (count <= 1 || isPaused) {
        return undefined;
      }
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) {
        return undefined;
      }
      const timer = window.setInterval(() => {
        setActiveIndex((current) => (current + 1) % count);
      }, clampedAutoPlayMs);
      return () => window.clearInterval(timer);
    }, [count, isPaused, clampedAutoPlayMs]);

    if (count === 0) {
      return null;
    }

    const goTo = (index) => {
      setActiveIndex(((index % count) + count) % count);
    };

    const handleTouchStart = (event) => {
      setIsPaused(true);
      touchStartX.current = event.touches[0] ? event.touches[0].clientX : null;
    };

    const handleTouchEnd = (event) => {
      const startX = touchStartX.current;
      const endX = event.changedTouches[0] ? event.changedTouches[0].clientX : null;
      touchStartX.current = null;
      setIsPaused(false);
      if (startX === null || endX === null) {
        return;
      }
      if (startX - endX > 40) {
        goTo(activeIndex + 1);
      } else if (endX - startX > 40) {
        goTo(activeIndex - 1);
      }
    };

    const carouselStyle = {
      "--novelcarousel-radius": `${clampedRadius}px`,
      "--novelcarousel-surface": surfaceColor,
      "--novelcarousel-accent": accentColor,
      ...style,
    };

    const combinedClasses = ["novelcarousel", className].filter(Boolean).join(" ");

    return (
      <section
        ref={ref}
        className={combinedClasses}
        style={carouselStyle}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        {...props}
      >
        <div
          className="novelcarousel__track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {novels.map((novel, index) => (
            <article
              key={novel.slug || index}
              className="novelcarousel__slide"
              onClick={onNovelClick ? () => onNovelClick(novel) : undefined}
            >
              <div className="novelcarousel__cover">
                <PhotoPlace src={novel.coverSrc} alt={novel.title} shape="rectangle" ratio="2x3" loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} />
              </div>
              <div className="novelcarousel__body">
                <Text as="h2" size="xl" bold={true} content={novel.title} textColor={textColor} {...titleProps} />
                {novel.chapterInfo ? (
                  <Text as="span" size="sm" content={novel.chapterInfo} textColor={textColor} {...infoProps} />
                ) : null}
                {novel.badges && novel.badges.length > 0 ? (
                  <div className="novelcarousel__badges">
                    {novel.badges.map((badge, badgeIndex) => {
                      const badgeText = typeof badge === "object" ? badge.text : badge;
                      const badgeItemProps = typeof badge === "object" ? badge : {};
                      return (
                        <Badge key={badgeIndex} size="sm" {...badgeProps} {...badgeItemProps}>
                          {badgeText}
                        </Badge>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
        {count > 1 ? (
          <>
            <div className="novelcarousel__controls">
              <Button
                shape="circle"
                size="sm"
                bgColor={surfaceColor}
                textColor={textColor}
                aria-label="Novel sebelumnya"
                onClick={() => goTo(activeIndex - 1)}
                {...buttonProps}
              >
                ‹
              </Button>
              <Button
                shape="circle"
                size="sm"
                bgColor={surfaceColor}
                textColor={textColor}
                aria-label="Novel berikutnya"
                onClick={() => goTo(activeIndex + 1)}
                {...buttonProps}
              >
                ›
              </Button>
            </div>
            <div className="novelcarousel__dots">
              {novels.map((novel, index) => (
                <button
                  key={novel.slug || index}
                  type="button"
                  className={
                    index === activeIndex
                      ? "novelcarousel__dot novelcarousel__dot--active"
                      : "novelcarousel__dot"
                  }
                  aria-label={`Ke novel ${index + 1}`}
                  onClick={() => goTo(index)}
                />
              ))}
            </div>
          </>
        ) : null}
      </section>
    );
  }
);

NovelCarousel.displayName = "NovelCarousel";

export default NovelCarousel;
