import React, { forwardRef } from "react";
import Text from "../../atom/text/Text.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import "./ArticleHeader.css";

const ArticleHeader = forwardRef(
  (
    {
      novelTitle = "",
      chapterTitle = "",
      infoText = "",
      showDivider = true,
      novelTitleProps = {},
      chapterTitleProps = {},
      infoProps = {},
      dividerProps = {},
      gap = 8,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(32, Math.max(0, Number(gap) || 0));

    const headerStyle = {
      "--articleheader-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["articleheader", className].filter(Boolean).join(" ");

    return (
      <header ref={ref} className={combinedClasses} style={headerStyle} {...props}>
        {novelTitle ? <Text as="span" size="sm" content={novelTitle} {...novelTitleProps} /> : null}
        <Text as="h1" size="xl" bold={true} content={chapterTitle} {...chapterTitleProps} />
        {infoText ? <Text as="span" size="sm" content={infoText} {...infoProps} /> : null}
        {showDivider ? <Divider variant="solid" thickness={2} {...dividerProps} /> : null}
      </header>
    );
  }
);

ArticleHeader.displayName = "ArticleHeader";

export default ArticleHeader;
