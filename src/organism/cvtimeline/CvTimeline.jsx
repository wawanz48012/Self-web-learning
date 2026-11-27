import React, { forwardRef, useState } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import "./CvTimeline.css";

const CvTimeline = forwardRef(
  (
    {
      title = "",
      items = [],
      dotColor = "",
      lineColor = "",
      titleProps = {},
      badgeButtonProps = {},
      activeBadgeButtonProps = {},
      periodProps = {},
      descriptionProps = {},
      gap = 20,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [openIndex, setOpenIndex] = useState(-1);

    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const timelineStyle = {
      "--cvtimeline-gap": `${clampedGap}px`,
      ...(dotColor ? { "--cvtimeline-dot-color": dotColor } : {}),
      ...(lineColor ? { "--cvtimeline-line-color": lineColor } : {}),
      ...style,
    };

    const combinedClasses = ["cvtimeline", className].filter(Boolean).join(" ");

    const handleToggle = (index) => {
      setOpenIndex(openIndex === index ? -1 : index);
    };

    return (
      <section ref={ref} className={combinedClasses} style={timelineStyle} {...props}>
        {title ? (
          <Text as="h3" size="lg" bold {...titleProps}>
            {title}
          </Text>
        ) : null}
        <div className="cvtimeline__list">
          {items.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className="cvtimeline__item">
                <span className="cvtimeline__dot" />
                <div className="cvtimeline__body">
                  <Button
                    size="sm"
                    onClick={() => handleToggle(index)}
                    {...badgeButtonProps}
                    {...(isOpen ? activeBadgeButtonProps : {})}
                  >
                    {`${item.badgeText} ${isOpen ? "▴" : "▾"}`}
                  </Button>
                  {item.periodText ? (
                    <Text as="span" size="sm" {...periodProps}>
                      {item.periodText}
                    </Text>
                  ) : null}
                  {isOpen && item.descriptionText ? (
                    <div className="cvtimeline__dropdown">
                      <Text
                        as="p"
                        segments={item.segments || []}
                        {...descriptionProps}
                      >
                        {item.descriptionText}
                      </Text>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }
);

CvTimeline.displayName = "CvTimeline";

export default CvTimeline;
