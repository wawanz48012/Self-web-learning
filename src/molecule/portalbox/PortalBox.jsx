import React, { forwardRef } from "react";
import Text from "../../atom/text/Text.jsx";
import Button from "../../atom/button/Button.jsx";
import "./PortalBox.css";

const PortalBox = forwardRef(
  (
    {
      titleFirst = "",
      titleSecond = "",
      firstColor = "",
      secondColor = "",
      logoIcon = null,
      logoSvg = "",
      logoAlt = "",
      logoLetter = "",
      description = "",
      descriptionProps = {},
      onClick,
      bgColor = "",
      borderColor = "",
      radius = 12,
      firstTitleProps = {},
      secondTitleProps = {},
      logoProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const clampedRadius = Math.min(64, Math.max(0, Number(radius) || 0));

    const boxStyle = {
      "--portalbox-gap": `${clampedGap}px`,
      "--portalbox-radius": `${clampedRadius}px`,
      ...(bgColor ? { "--portalbox-bg-color": bgColor } : {}),
      ...(borderColor ? { "--portalbox-border-color": borderColor } : {}),
      ...(firstColor ? { "--portalbox-accent": firstColor } : {}),
      ...style,
    };

    const combinedClasses = [
      "portalbox",
      onClick ? "portalbox--clickable" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <article ref={ref} className={combinedClasses} style={boxStyle} onClick={onClick} {...props}>
        <div className="portalbox__title">
          <Text as="span" size="lg" bold={true} content={titleFirst} textColor={firstColor} {...firstTitleProps} />
          <Text as="span" size="lg" bold={true} content={titleSecond} textColor={secondColor} {...secondTitleProps} />
        </div>
        {logoSvg ? (
          <img className="portalbox__logo" src={logoSvg} alt={logoAlt} />
        ) : (
          <Button
            shape="circle"
            size="lg"
            iconAlt={logoAlt}
            leftIcon={logoIcon}
            onClick={onClick}
            {...logoProps}
          >
            {logoLetter}
          </Button>
        )}
        {description ? (
          <Text as="p" size="sm" content={description} textColor="#9ca3af" {...descriptionProps} />
        ) : null}
      </article>
    );
  }
);

PortalBox.displayName = "PortalBox";

export default PortalBox;
