import React, { forwardRef, useState } from "react";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Text from "../../atom/text/Text.jsx";
import Badge from "../../atom/badge/Badge.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import "./ProductHeader.css";

const ProductHeader = forwardRef(
  (
    {
      photos = [],
      name = "",
      stockText = "",
      material = "",
      length = null,
      width = null,
      height = null,
      priceText = "",
      descriptionTitle = "Deskripsi",
      description = "",
      descriptionSegments = [],
      contact = null,
      photoProps = {},
      thumbProps = {},
      titleProps = {},
      badgeProps = {},
      infoProps = {},
      priceProps = {},
      descriptionTitleProps = {},
      descriptionProps = {},
      dividerProps = {},
      activeBorderColor = "",
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const safeIndex = Math.min(Math.max(activeIndex, 0), Math.max(photos.length - 1, 0));
    const activePhoto = photos[safeIndex] || "";

    const headerStyle = {
      "--productheader-gap": `${clampedGap}px`,
      ...(activeBorderColor ? { "--productheader-active-border-color": activeBorderColor } : {}),
      ...style,
    };

    const combinedClasses = ["productheader", className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={headerStyle} {...props}>
        <div className="productheader__top">
          <div className="productheader__photo">
            <PhotoPlace src={activePhoto} alt={name} shape="rectangle" ratio="1x1" loading="eager" fetchPriority="high" {...photoProps} />
          </div>
          <div className="productheader__info">
            <Text as="h1" size="xl" bold={true} content={name} {...titleProps} />
            {stockText ? (
              <div className="productheader__stock">
                <Badge {...badgeProps}>{stockText}</Badge>
              </div>
            ) : null}
            {material ? <Text as="span" size="sm" content={`Bahan: ${material}`} {...infoProps} /> : null}
            {length !== null && length !== undefined ? <Text as="span" size="sm" content={`Panjang: ${length} cm`} {...infoProps} /> : null}
            {width !== null && width !== undefined ? <Text as="span" size="sm" content={`Lebar: ${width} cm`} {...infoProps} /> : null}
            {height !== null && height !== undefined ? <Text as="span" size="sm" content={`Tinggi: ${height} cm`} {...infoProps} /> : null}
            {priceText ? <Text as="span" size="lg" bold={true} content={priceText} {...priceProps} /> : null}
          </div>
        </div>
        {photos.length > 1 ? (
          <div className="productheader__gallery">
            {photos.map((photo, index) => (
              <button
                key={index}
                type="button"
                className={index === safeIndex ? "productheader__thumb productheader__thumb--active" : "productheader__thumb"}
                onClick={() => setActiveIndex(index)}
                aria-label={`Foto produk ${index + 1}`}
              >
                <PhotoPlace src={photo} alt={name} shape="rectangle" ratio="1x1" {...thumbProps} />
              </button>
            ))}
          </div>
        ) : null}
        <Divider variant="solid" thickness={1} {...dividerProps} />
        <div className="productheader__description">
          <Text as="h3" size="lg" bold={true} content={descriptionTitle} {...descriptionTitleProps} />
          <Text as="p" size="md" content={description} segments={descriptionSegments} {...descriptionProps} />
        </div>
        {contact}
      </section>
    );
  }
);

ProductHeader.displayName = "ProductHeader";

export default ProductHeader;
