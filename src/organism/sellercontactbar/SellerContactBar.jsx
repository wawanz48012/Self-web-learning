import React, { forwardRef } from "react";
import Text from "../../atom/text/Text.jsx";
import Button from "../../atom/button/Button.jsx";
import "./SellerContactBar.css";

const SellerContactBar = forwardRef(
  (
    {
      isLoggedIn = false,
      contactItems = [],
      lockedText = "Kontak Penjual",
      unlockedText = "Chat Penjual",
      onLockedClick,
      onContactClick,
      disabled = false,
      isLoading = false,
      buttonProps = {},
      labelProps = {},
      valueProps = {},
      gap = 8,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(32, Math.max(0, Number(gap) || 0));

    const barStyle = {
      "--sellercontactbar-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["sellercontactbar", className].filter(Boolean).join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={barStyle} {...props}>
        {isLoggedIn && contactItems.length > 0 ? (
          <div className="sellercontactbar__items">
            {contactItems.map((item, index) => (
              <div key={index} className="sellercontactbar__item">
                <Text as="span" size="sm" bold={true} content={item.label} {...labelProps} />
                <Text as="span" size="sm" content={item.value} {...valueProps} />
              </div>
            ))}
          </div>
        ) : null}
        <Button
          fullWidth={true}
          disabled={disabled}
          isLoading={isLoading}
          onClick={isLoggedIn ? onContactClick : onLockedClick}
          {...buttonProps}
        >
          {isLoggedIn ? unlockedText : lockedText}
        </Button>
      </div>
    );
  }
);

SellerContactBar.displayName = "SellerContactBar";

export default SellerContactBar;
