import React, { forwardRef, useState } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import Icon from "../../atom/icon/Icon.jsx";
import "./CvContact.css";

const CvContact = forwardRef(
  (
    {
      title = "Kontak",
      contacts = [],
      bgColor = "",
      openBorderColor = "",
      radius = 12,
      titleProps = {},
      iconProps = {},
      labelProps = {},
      valueProps = {},
      gap = 12,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [openIndex, setOpenIndex] = useState(-1);

    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const clampedRadius = Math.min(48, Math.max(0, Number(radius) || 0));

    const sectionStyle = {
      "--cvcontact-gap": `${clampedGap}px`,
      "--cvcontact-radius": `${clampedRadius}px`,
      ...(bgColor ? { "--cvcontact-bg-color": bgColor } : {}),
      ...(openBorderColor
        ? { "--cvcontact-open-border-color": openBorderColor }
        : {}),
      ...style,
    };

    const combinedClasses = ["cvcontact", className].filter(Boolean).join(" ");

    const handleToggle = (index) => {
      setOpenIndex(openIndex === index ? -1 : index);
    };

    return (
      <section ref={ref} className={combinedClasses} style={sectionStyle} {...props}>
        {title ? (
          <Text as="h3" size="lg" bold {...titleProps}>
            {title}
          </Text>
        ) : null}
        <div className="cvcontact__list">
          {contacts.map((contact, index) => {
            const isOpen = openIndex === index;
            return (
              <button
                key={index}
                type="button"
                className={
                  isOpen
                    ? "cvcontact__item cvcontact__item--open"
                    : "cvcontact__item"
                }
                onClick={() => handleToggle(index)}
              >
                <Button
                  shape="circle"
                  size="sm"
                  leftIcon={contact.icon || (!contact.iconSvg ? <Icon name={/mail/i.test(contact.label||"") ? "mail" : /linkedin/i.test(contact.label||"") ? "linkedin" : /whats/i.test(contact.label||"") ? "whatsapp" : "mail"} size={16} color="#ffffff" /> : null)}
                  iconSvg={contact.iconSvg}
                  iconAlt={contact.label || ""}
                  {...iconProps}
                />
                <span className="cvcontact__body">
                  <Text
                    as="span"
                    size={isOpen ? "sm" : "md"}
                    bold={!isOpen}
                    {...labelProps}
                  >
                    {contact.label}
                  </Text>
                  {isOpen ? (
                    <Text as="span" bold {...valueProps}>
                      {contact.value}
                    </Text>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }
);

CvContact.displayName = "CvContact";

export default CvContact;
