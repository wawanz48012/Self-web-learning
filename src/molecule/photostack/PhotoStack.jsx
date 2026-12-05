import React, { forwardRef, useState } from "react";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import "./PhotoStack.css";

const STACK_POSITIONS = [
  { rotate: 0, x: 0, y: 0, scale: 1 },
  { rotate: 6, x: 10, y: 6, scale: 0.97 },
  { rotate: -7, x: -10, y: 10, scale: 0.94 },
  { rotate: 10, x: 14, y: 14, scale: 0.91 },
  { rotate: -11, x: -14, y: 18, scale: 0.88 },
];

const PhotoStack = forwardRef(
  (
    {
      photos = [],
      ratio = "3x4",
      onPhotoChange,
      photoProps = {},
      width = 240,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [activeIndex, setActiveIndex] = useState(0);

    const clampedWidth = Math.min(480, Math.max(120, Number(width) || 240));

    const stackStyle = {
      "--photostack-width": `${clampedWidth}px`,
      ...style,
    };

    const combinedClasses = ["photostack", className].filter(Boolean).join(" ");

    const handlePhoto = (index) => {
      if (index !== activeIndex) {
        setActiveIndex(index);
        if (onPhotoChange) {
          onPhotoChange(index);
        }
      }
    };

    const orderOf = (index) => {
      const total = photos.length;
      return (index - activeIndex + total) % total;
    };

    return (
      <div ref={ref} className={combinedClasses} style={stackStyle} {...props}>
        {photos.map((photo, index) => {
          const order = orderOf(index);
          const position =
            STACK_POSITIONS[Math.min(order, STACK_POSITIONS.length - 1)];
          const photoStyle = {
            transform: `translate(${position.x}px, ${position.y}px) rotate(${position.rotate}deg) scale(${position.scale})`,
            zIndex: photos.length - order,
          };
          return (
            <button
              key={index}
              type="button"
              className="photostack__photo"
              style={photoStyle}
              onClick={() => handlePhoto(index)}
            >
              <PhotoPlace
                src={photo.src || photo}
                alt={photo.alt || ""}
                shape="rectangle"
                ratio={ratio}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                {...photoProps}
              />
            </button>
          );
        })}
      </div>
    );
  }
);

PhotoStack.displayName = "PhotoStack";

export default PhotoStack;
