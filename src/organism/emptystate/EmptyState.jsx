import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import "./EmptyState.css";

const EmptyState = forwardRef(
  (
    {
      icon = null,
      iconSvg = "",
      title = "Tidak ada data",
      description = "",
      actionText = "",
      onAction,
      iconProps = {},
      titleProps = {},
      descriptionProps = {},
      actionProps = {},
      gap = 12,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const stateStyle = {
      "--emptystate-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["emptystate", className].filter(Boolean).join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={stateStyle} {...props}>
        <Button shape="circle" size="lg" iconSvg={iconSvg} leftIcon={icon} disabled={true} {...iconProps}>
          {icon || iconSvg ? "" : "∅"}
        </Button>
        <Text as="h3" size="lg" bold={true} content={title} align="center" {...titleProps} />
        {description ? <Text as="p" size="md" content={description} align="center" {...descriptionProps} /> : null}
        {actionText ? (
          <Button onClick={onAction} {...actionProps}>
            {actionText}
          </Button>
        ) : null}
      </section>
    );
  }
);

EmptyState.displayName = "EmptyState";

export default EmptyState;
