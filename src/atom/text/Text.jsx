import React, { forwardRef } from "react";
import "./Text.css";

const ALLOWED_TAGS = ["p", "span", "h1", "h2", "h3", "h4", "label"];

const FONT_STACKS = {
  sans: "Calibri, Arial, Helvetica, sans-serif",
  serif: "Georgia, \"Times New Roman\", Times, serif",
  mono: "\"Courier New\", Courier, monospace",
  comic: "\"Comic Sans MS\", \"Comic Neue\", cursive",
};

const Text = forwardRef(
  (
    {
      children,
      content = "",
      segments = [],
      as = "p",
      size = "md",
      fontSize = null,
      fontFamily = "sans",
      textColor = "",
      bgColor = "",
      bgTransparency = 0,
      bold = false,
      italic = false,
      align = "left",
      lineHeight = null,
      radius = 0,
      borderColor = "",
      borderWidth = 0,
      htmlFor = undefined,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const Component = ALLOWED_TAGS.includes(as) ? as : "p";
    const clampedTransparency = Math.min(100, Math.max(0, Number(bgTransparency) || 0));
    const alpha = 1 - clampedTransparency / 100;
    const clampedFontSize =
      fontSize !== null && fontSize !== ""
        ? Math.min(96, Math.max(10, Number(fontSize) || 16))
        : null;
    const clampedLineHeight =
      lineHeight !== null && lineHeight !== ""
        ? Math.min(3, Math.max(1, Number(lineHeight) || 1.5))
        : null;
    const clampedRadius = Math.min(100, Math.max(0, Number(radius) || 0));
    const fontStack = FONT_STACKS[fontFamily] || FONT_STACKS.sans;
    const hasSegments = Array.isArray(segments) && segments.length > 0;

    const textStyle = {
      "--text-bg-alpha": alpha,
      "--text-radius": `${clampedRadius}px`,
      "--text-border-width": `${Math.min(8, Math.max(0, Number(borderWidth) || 0))}px`,
      ...(borderColor ? { "--text-border-color": borderColor } : {}),
      "--text-align": ["left", "center", "right", "justify"].includes(align) ? align : "left",
      "--text-font-family": fontStack,
      ...(textColor ? { "--text-color": textColor } : {}),
      ...(bgColor ? { "--text-bg-color": bgColor } : {}),
      ...(clampedFontSize ? { "--text-font-size": `${clampedFontSize}px` } : {}),
      ...(clampedLineHeight ? { "--text-line-height": clampedLineHeight } : {}),
      ...style,
    };

    const combinedClasses = [
      "text",
      `text--${size}`,
      bold ? "text--bold" : "",
      italic ? "text--italic" : "",
      bgColor ? "text--has-bg" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const tagProps = Component === "label" && htmlFor ? { htmlFor } : {};

    const renderSegments = () =>
      segments.map((segment, index) => {
        const segmentText = segment && segment.text ? String(segment.text) : "";
        if (segment && segment.bold && segment.italic) {
          return (
            <strong key={index}>
              <em>{segmentText}</em>
            </strong>
          );
        }
        if (segment && segment.bold) {
          return <strong key={index}>{segmentText}</strong>;
        }
        if (segment && segment.italic) {
          return <em key={index}>{segmentText}</em>;
        }
        return <React.Fragment key={index}>{segmentText}</React.Fragment>;
      });

    return (
      <Component ref={ref} className={combinedClasses} style={textStyle} {...tagProps} {...props}>
        {hasSegments
          ? renderSegments()
          : children !== undefined && children !== null
            ? children
            : content}
      </Component>
    );
  }
);

Text.displayName = "Text";

export default Text;
