import React, { forwardRef } from "react";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Text from "../../atom/text/Text.jsx";
import Badge from "../../atom/badge/Badge.jsx";
import "./ProductBar.css";

const ProductBar = forwardRef(
  (
    {
      photoSrc = "",
      name = "",
      material = "",
      length = null,
      width = null,
      height = null,
      stockText = "",
      priceText = "",
      outOfStock = false,
      onClick,
      photoProps = {},
      titleProps = {},
      specProps = {},
      badgeProps = {},
      priceProps = {},
      gap = 12,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(32, Math.max(0, Number(gap) || 0));
    const hasDimensions = length !== null && width !== null && height !== null;
    const dimensionText = hasDimensions ? `${length} × ${width} × ${height} cm` : "";
    const specText = [material, dimensionText].filter(Boolean).join(" · ");

    const productBarStyle = {
      "--productbar-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = [
      "productbar",
      outOfStock ? "productbar--out" : "",
      onClick ? "productbar--clickable" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <article ref={ref} className={combinedClasses} style={productBarStyle} onClick={onClick} {...props}>
        <div className="productbar__photo">
          <PhotoPlace src={photoSrc} alt={name} shape="rectangle" ratio="1x1" {...photoProps} />
        </div>
        <div className="productbar__body">
          <Text as="h3" size="md" bold={true} content={name} {...titleProps} />
          {specText ? <Text as="span" size="sm" content={specText} {...specProps} /> : null}
          <div className="productbar__meta">
            {stockText ? (
              <Badge size="sm" {...badgeProps}>
                {stockText}
              </Badge>
            ) : null}
            {priceText ? <Text as="span" size="md" bold={true} content={priceText} {...priceProps} /> : null}
          </div>
        </div>
      </article>
    );
  }
);

ProductBar.displayName = "ProductBar";

export default ProductBar;
