import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import "./Footer.css";

const Footer = forwardRef(
  (
    {
      logoIcon = null,
      logoSvg = "",
      logoAlt = "",
      titleFirst = "",
      titleSecond = "",
      firstColor = "",
      secondColor = "",
      onLogoClick,
      description = "",
      columns = [],
      onNavigate,
      socialIcons = [],
      onSocialClick,
      copyrightText = "",
      showDivider = true,
      bgColor = "",
      logoProps = {},
      firstTitleProps = {},
      secondTitleProps = {},
      descriptionProps = {},
      headingProps = {},
      linkProps = {},
      iconProps = {},
      copyrightProps = {},
      dividerProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const footerStyle = {
      "--footer-gap": `${clampedGap}px`,
      ...(bgColor ? { "--footer-bg-color": bgColor } : {}),
      ...style,
    };

    const combinedClasses = ["footer", className].filter(Boolean).join(" ");

    const handleNavigate = (link) => {
      if (onNavigate) {
        onNavigate(link.value);
      }
    };

    const handleSocial = (index) => {
      if (onSocialClick) {
        onSocialClick(index);
      }
    };

    return (
      <footer ref={ref} className={combinedClasses} style={footerStyle} {...props}>
        {showDivider ? <Divider variant="solid" thickness={2} {...dividerProps} /> : null}
        <div className="footer__brand">
          <Button
            shape="circle"
            iconSvg={logoSvg}
            iconAlt={logoAlt}
            leftIcon={logoIcon}
            onClick={onLogoClick}
            {...logoProps}
          />
          <div className="footer__title">
            <Text as="span" size="lg" bold={true} content={titleFirst} textColor={firstColor} {...firstTitleProps} />
            <Text as="span" size="lg" bold={true} content={titleSecond} textColor={secondColor} {...secondTitleProps} />
          </div>
          {socialIcons.length > 0 ? (
            <div className="footer__social">
              {socialIcons.map((icon, index) => (
                <Button
                  key={index}
                  shape="circle"
                  size="sm"
                  leftIcon={icon}
                  onClick={() => handleSocial(index)}
                  {...iconProps}
                />
              ))}
            </div>
          ) : null}
        </div>
        {description ? <Text as="p" size="md" content={description} {...descriptionProps} /> : null}
        {columns.length > 0 ? (
          <div className="footer__columns">
            {columns.map((column, columnIndex) => (
              <div key={columnIndex} className="footer__column">
                <Text as="h4" size="md" bold={true} content={column.heading} {...headingProps} />
                {column.links.map((link, linkIndex) => (
                  <Button
                    key={linkIndex}
                    size="sm"
                    bgTransparency={100}
                    textColor={link.color || ""}
                    onClick={() => handleNavigate(link)}
                    {...linkProps}
                  >
                    {link.label}
                  </Button>
                ))}
              </div>
            ))}
          </div>
        ) : null}
        {copyrightText ? <Text as="span" size="sm" content={copyrightText} {...copyrightProps} /> : null}
      </footer>
    );
  }
);

Footer.displayName = "Footer";

export default Footer;
