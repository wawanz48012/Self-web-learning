import React, { forwardRef, useState } from "react";
import Header from "../../organism/header/Header.jsx";
import Footer from "../../organism/footer/Footer.jsx";
import ChapterReader from "../../organism/chapterreader/ChapterReader.jsx";
import LoadingState from "../../organism/loadingstate/LoadingState.jsx";
import EmptyState from "../../organism/emptystate/EmptyState.jsx";
import Button from "../../atom/button/Button.jsx";
import "./ChapterRead.css";

const ChapterRead = forwardRef(
  (
    {
      novelTitle = "",
      chapterTitle = "",
      content = "",
      prevChapter = null,
      nextChapter = null,
      chapters = [],
      currentChapterNumber = null,
      onChapterSelect,
      isLoading = false,
      notFound = false,
      onPrev,
      onNext,
      onBack,
      onNovelClick,
      isLoggedIn = false,
      userName = "",
      onLogin,
      onLogout,
      onLogoClick,
      onSearch,
      searchValue,
      onSearchChange,
      accentColor = "#facc15",
      bgColor = "#0b0b0f",
      textColor = "#f9fafb",
      headerProps = {},
      footerProps = {},
      readerProps = {},
      navButtonProps = {},
      gap = 24,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(64, Math.max(0, Number(gap) || 0));
    const [localSearchValue, setLocalSearchValue] = useState("");
    const effectiveSearchValue = searchValue !== undefined ? searchValue : localSearchValue;
    const handleSearchChange = (input) => {
      const nextValue = typeof input === "string" ? input : input && input.target ? input.target.value : "";
      setLocalSearchValue(nextValue);
      if (onSearchChange) {
        onSearchChange(input);
      }
    };

    const pageStyle = {
      "--chapterread-gap": `${clampedGap}px`,
      backgroundColor: bgColor,
      color: textColor,
      ...style,
    };

    const combinedClasses = ["chapterread", className].filter(Boolean).join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        <Header
          titleFirst="Nana"
          titleSecond="Novel"
          titleSuffix=".ette"
          firstColor={accentColor}
          secondColor={textColor}
          searchValue={effectiveSearchValue}
          onSearchChange={handleSearchChange}
          onSearch={onSearch}
          searchPlaceholder="Cari novel..."
          isLoggedIn={isLoggedIn}
          userName={userName}
          onLogin={onLogin}
          onLogout={onLogout}
          onLogoClick={onLogoClick}
          searchProps={{ buttonProps: { bgColor: accentColor, textColor: "#111827" } }}
          buttonProps={{ bgColor: accentColor, textColor: "#111827" }}
          {...headerProps}
        />
        <main className="chapterread__main">
          {isLoading ? (
            <LoadingState variant="text" count={5} />
          ) : notFound ? (
            <EmptyState title="Chapter tidak ditemukan" description="Chapter yang dicari tidak ada." />
          ) : (
            <>
              <ChapterReader
                novelTitle={novelTitle}
                chapterTitle={chapterTitle}
                content={content}
                onBack={onBack}
                backText="← Profil Novel"
                onNovelClick={onNovelClick}
                headerProps={{ novelTitleProps: { textColor }, chapterTitleProps: { textColor }, infoProps: { textColor } }}
                bodyProps={{ textColor }}
                buttonProps={{ bgColor: accentColor, textColor: "#111827" }}
                {...readerProps}
              />
              <nav className="chapterread__nav">
                <Button
                  bgColor={accentColor}
                  textColor="#111827"
                  disabled={!prevChapter}
                  onClick={onPrev}
                  {...navButtonProps}
                >
                  ← Chapter Sebelumnya
                </Button>
                {chapters.length > 0 ? (
                  <select
                    className="chapterread__picker"
                    aria-label="Pilih chapter"
                    value={currentChapterNumber === null ? "" : String(currentChapterNumber)}
                    onChange={(event) => onChapterSelect && onChapterSelect(Number(event.target.value))}
                    style={{
                      "--chapterread-picker-bg": "#26262f",
                      "--chapterread-picker-text": textColor,
                      "--chapterread-picker-border": accentColor,
                    }}
                  >
                    {chapters.map((chapter) => (
                      <option key={chapter.value} value={String(chapter.value)}>
                        {chapter.label}
                      </option>
                    ))}
                  </select>
                ) : null}
                <Button
                  bgColor={accentColor}
                  textColor="#111827"
                  disabled={!nextChapter}
                  onClick={onNext}
                  {...navButtonProps}
                >
                  Chapter Berikutnya →
                </Button>
              </nav>
            </>
          )}
        </main>
        <Footer
          titleFirst="Nana"
          titleSecond="Novel"
          titleSuffix=".ette"
          firstColor={accentColor}
          secondColor={textColor}
          description="Web novel — baca Bloom on Snowfield, login untuk berkomentar & bookmark."
          copyrightText="© 2026 NanaNovel"
          descriptionProps={{ textColor }}
          copyrightProps={{ textColor }}
          headingProps={{ textColor }}
          linkProps={{ textColor }}
          {...footerProps}
        />
      </div>
    );
  }
);

ChapterRead.displayName = "ChapterRead";

export default ChapterRead;
