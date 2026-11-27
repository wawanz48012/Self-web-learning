import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import "./Navigation.css";

const Navigation = forwardRef(
  (
    {
      links = [],
      activeValue = "",
      onNavigate,
      layout = "horizontal",
      buttonProps = {},
      activeButtonProps = {},
      activeColor = "",
      gap = 8,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const validLayout = layout === "vertical" ? "vertical" : "horizontal";
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const navigationStyle = {
      "--navigation-gap": `${clampedGap}px`,
      ...(activeColor ? { "--navigation-active-color": activeColor } : {}),
      ...style,
    };

    const combinedClasses = ["navigation", `navigation--${validLayout}`, className]
      .filter(Boolean)
      .join(" ");

    const handleClick = (link) => {
      if (onNavigate) {
        onNavigate(link.value);
      }
    };

    return (
      <nav ref={ref} className={combinedClasses} style={navigationStyle} {...props}>
        {links.map((link, index) => {
          const isActive = link.value === activeValue;
          return (
            <span key={index} className={isActive ? "navigation__item navigation__item--active" : "navigation__item"}>
              <Button
                size="sm"
                bgTransparency={100}
                onClick={() => handleClick(link)}
                {...buttonProps}
                {...(isActive ? activeButtonProps : {})}
              >
                {link.label}
              </Button>
            </span>
          );
        })}
      </nav>
    );
  }
);

Navigation.displayName = "Navigation";

export default Navigation;
