import React, { forwardRef, useState } from "react";
import Header from "../../organism/header/Header.jsx";
import Footer from "../../organism/footer/Footer.jsx";
import ChapterReader from "../../organism/chapterreader/ChapterReader.jsx";
import LoadingState from "../../organism/loadingstate/LoadingState.jsx";
import EmptyState from "../../organism/emptystate/EmptyState.jsx";
import Button from "../../atom/button/Button.jsx";
import Icon from "../../atom/icon/Icon.jsx";
import CommentSection from "../../organism/commentsection/CommentSection.jsx";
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
      comments = [],
      userStatus = "active",
      commentValue = "",
      onCommentChange,
      onSubmitComment,
      isCommentLoading = false,
      onGuestLogin,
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
    const [isPickerOpen, setIsPickerOpen] = useState(false);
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
                <button type="button" className="chapterread__nav-icon" onClick={prevChapter ? onPrev : onBack} aria-label={prevChapter ? "Chapter sebelumnya" : "Kembali ke profil novel"}>
                  <Icon name={prevChapter ? "chevronLeft" : "home"} size={22} color={accentColor} />
                </button>
                <div className="chapterread__picker-wrap">
                  {isPickerOpen ? (
                    <div className="chapterread__picker-menu">
                      {chapters.map((chapter) => (
                        <button key={chapter.value} type="button" className={Number(chapter.value) === Number(currentChapterNumber) ? "chapterread__picker-item chapterread__picker-item--active" : "chapterread__picker-item"} onClick={() => { setIsPickerOpen(false); onChapterSelect && onChapterSelect(Number(chapter.value)); }}>
                          {chapter.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <button type="button" className="chapterread__nav-icon" onClick={() => setIsPickerOpen((current) => !current)} aria-label="Daftar chapter">
                    <Icon name="list" size={22} color={accentColor} />
                  </button>
                </div>
                <button type="button" className="chapterread__nav-icon chapterread__nav-icon--next" style={{ backgroundColor: accentColor }} disabled={!nextChapter} onClick={onNext} aria-label="Chapter berikutnya">
                  <Icon name="chevronRight" size={22} color="#111827" />
                </button>
              </nav>
              <div className="chapterread__comments">
                <CommentSection
                  title="Komentar"
                  countText={`${comments.length} komentar`}
                  comments={comments}
                  isLoggedIn={isLoggedIn}
                  isMuted={userStatus === "muted"}
                  formValue={commentValue}
                  onFormChange={onCommentChange}
                  onSubmitComment={onSubmitComment}
                  isLoading={isCommentLoading}
                  onGuestLogin={onGuestLogin}
                  titleProps={{ textColor }}
                  countProps={{ textColor }}
                  guestTextProps={{ textColor }}
                  emptyProps={{ textColor }}
                  itemProps={{ nameProps: { textColor }, timeProps: { textColor }, commentProps: { textColor } }}
                  formProps={{ buttonProps: { bgColor: accentColor, textColor: "#111827" } }}
                  guestButtonProps={{ bgColor: accentColor, textColor: "#111827" }}
                />
              </div>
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
