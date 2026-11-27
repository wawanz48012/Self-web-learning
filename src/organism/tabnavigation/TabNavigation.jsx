import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import "./TabNavigation.css";

const SIZES = ["sm", "md", "lg"];

const TabNavigation = forwardRef(
  (
    {
      tabs = [],
      activeValue = "",
      onChange,
      size = "md",
      bgColor = "",
      radius = 10,
      buttonProps = {},
      activeButtonProps = {},
      gap = 6,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const safeSize = SIZES.includes(size) ? size : "md";
    const clampedGap = Math.min(24, Math.max(0, Number(gap) || 0));
    const clampedRadius = Math.min(48, Math.max(0, Number(radius) || 0));

    const tabStyle = {
      "--tabnavigation-gap": `${clampedGap}px`,
      "--tabnavigation-radius": `${clampedRadius}px`,
      ...(bgColor ? { "--tabnavigation-bg-color": bgColor } : {}),
      ...style,
    };

    const combinedClasses = ["tabnavigation", className].filter(Boolean).join(" ");

    const handleTab = (tab) => {
      if (onChange && tab.value !== activeValue) {
        onChange(tab.value);
      }
    };

    return (
      <nav ref={ref} className={combinedClasses} style={tabStyle} {...props}>
        {tabs.map((tab, index) => {
          const isActive = tab.value === activeValue;
          return (
            <Button
              key={index}
              size={safeSize}
              leftIcon={tab.icon}
              onClick={() => handleTab(tab)}
              {...buttonProps}
              {...(isActive ? activeButtonProps : {})}
            >
              {tab.label}
            </Button>
          );
        })}
      </nav>
    );
  }
);

TabNavigation.displayName = "TabNavigation";

export default TabNavigation;
