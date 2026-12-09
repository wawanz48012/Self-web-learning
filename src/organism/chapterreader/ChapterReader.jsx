import React, { forwardRef, useState } from "react";
import Text from "../../atom/text/Text.jsx";
import Button from "../../atom/button/Button.jsx";
import ArticleHeader from "../../molecule/articleheader/ArticleHeader.jsx";
import Icon from "../../atom/icon/Icon.jsx";
import "./ChapterReader.css";

const ChapterReader = forwardRef(
  (
    {
      novelTitle = "",
      chapterTitle = "",
      infoText = "",
      content = "",
      segments = [],
      fontSize = 18,
      minFontSize = 14,
      maxFontSize = 26,
      fontStep = 2,
      maxHeight = 560,
      onBack,
      backText = "← Beranda",
      backIcon = null,
      onNovelClick,
      headerProps = {},
      bodyProps = {},
      buttonProps = {},
      backButtonProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedMin = Math.min(40, Math.max(10, Number(minFontSize) || 14));
    const clampedMax = Math.min(48, Math.max(clampedMin, Number(maxFontSize) || 26));
    const clampedStep = Math.min(6, Math.max(1, Number(fontStep) || 2));
    const [isFabOpen, setIsFabOpen] = useState(false);
    const [readerFontSize, setReaderFontSize] = useState(Math.min(clampedMax, Math.max(clampedMin, Number(fontSize) || 18)));
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const clampedMaxHeight = Math.min(1200, Math.max(200, Number(maxHeight) || 560));

    const readerStyle = {
      "--chapterreader-gap": `${clampedGap}px`,
      "--chapterreader-max-height": `${clampedMaxHeight}px`,
      ...style,
    };

    const combinedClasses = ["chapterreader", className].filter(Boolean).join(" ");

    const decreaseFont = () => {
      setReaderFontSize((previous) => Math.max(clampedMin, previous - clampedStep));
    };

    const increaseFont = () => {
      setReaderFontSize((previous) => Math.min(clampedMax, previous + clampedStep));
    };

    const novelTitleProps = {
      ...(headerProps.novelTitleProps || {}),
      ...(onNovelClick ? { onClick: onNovelClick } : {}),
    };

    return (
      <article ref={ref} className={combinedClasses} style={readerStyle} {...props}>
        <div className="chapterreader__head">
          <div className="chapterreader__head-main">
            <ArticleHeader novelTitle={novelTitle} chapterTitle={chapterTitle} infoText={infoText} {...headerProps} novelTitleProps={novelTitleProps} />
          </div>
        </div>
        <div className="chapterreader__scroll">
          <Text as="p" size="md" fontSize={readerFontSize} content={content} segments={segments} {...bodyProps} />
        </div>
        <div className="chapterreader__fab-wrap">
          {isFabOpen ? (
            <div className="chapterreader__fab-panel">
              <div className="chapterreader__font">
                <button type="button" className="chapterreader__font-btn" disabled={readerFontSize <= clampedMin} onClick={decreaseFont} aria-label="Perkecil huruf">A−</button>
                <span className="chapterreader__font-size">{readerFontSize}</span>
                <button type="button" className="chapterreader__font-btn" disabled={readerFontSize >= clampedMax} onClick={increaseFont} aria-label="Perbesar huruf">A+</button>
              </div>
              {onBack ? (
                <button type="button" className="chapterreader__back" onClick={onBack}>
                  <Icon name="chevronLeft" size={17} color="#facc15" /> {backText.replace("← ", "")}
                </button>
              ) : null}
            </div>
          ) : null}
          <button type="button" className="chapterreader__fab" onClick={() => setIsFabOpen((current) => !current)} aria-label="Pengaturan baca">
            <Icon name={isFabOpen ? "x" : "settings"} size={24} color="#111827" />
          </button>
        </div>
      </article>
    );
  }
);

ChapterReader.displayName = "ChapterReader";

export default ChapterReader;
