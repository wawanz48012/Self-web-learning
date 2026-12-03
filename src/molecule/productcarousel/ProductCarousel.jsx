import React, { forwardRef, useEffect, useRef, useState } from "react";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Text from "../../atom/text/Text.jsx";
import Badge from "../../atom/badge/Badge.jsx";
import Button from "../../atom/button/Button.jsx";
import "./ProductCarousel.css";

const ProductCarousel = forwardRef(
  (
    {
      products = [],
      onProductClick,
      autoPlayMs = 4000,
      accentColor = "#38bdf8",
      surfaceColor = "#f3f4f6",
      textColor = "#111827",
      titleProps = {},
      priceProps = {},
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
    const count = products.length;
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
      "--productcarousel-radius": `${clampedRadius}px`,
      "--productcarousel-surface": surfaceColor,
      "--productcarousel-accent": accentColor,
      ...style,
    };

    const combinedClasses = ["productcarousel", className].filter(Boolean).join(" ");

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
          className="productcarousel__track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {products.map((product, index) => (
            <article
              key={product.slug || index}
              className="productcarousel__slide"
              onClick={onProductClick ? () => onProductClick(product) : undefined}
            >
              <div className="productcarousel__photo">
                <PhotoPlace src={product.photoSrc} alt={product.name} shape="rectangle" ratio="1x1" />
              </div>
              <div className="productcarousel__body">
                {product.badges && product.badges.length > 0 ? (
                  <div className="productcarousel__badges">
                    {product.badges.map((badge, badgeIndex) => {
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
                <Text as="h2" size="xl" bold={true} content={product.name} textColor={textColor} {...titleProps} />
                {product.priceText ? (
                  <Text as="span" size="lg" bold={true} content={product.priceText} textColor={accentColor} {...priceProps} />
                ) : null}
                {product.infoText ? (
                  <Text as="span" size="sm" content={product.infoText} textColor={textColor} {...infoProps} />
                ) : null}
              </div>
            </article>
          ))}
        </div>
        {count > 1 ? (
          <>
            <div className="productcarousel__controls">
              <Button
                shape="circle"
                size="sm"
                bgColor={surfaceColor}
                textColor={textColor}
                aria-label="Produk sebelumnya"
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
                aria-label="Produk berikutnya"
                onClick={() => goTo(activeIndex + 1)}
                {...buttonProps}
              >
                ›
              </Button>
            </div>
            <div className="productcarousel__dots">
              {products.map((product, index) => (
                <button
                  key={product.slug || index}
                  type="button"
                  className={
                    index === activeIndex
                      ? "productcarousel__dot productcarousel__dot--active"
                      : "productcarousel__dot"
                  }
                  aria-label={`Ke produk ${index + 1}`}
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

ProductCarousel.displayName = "ProductCarousel";

export default ProductCarousel;
