import React, { forwardRef, useState } from "react";
import Header from "../../organism/header/Header.jsx";
import Footer from "../../organism/footer/Footer.jsx";
import NovelHeader from "../../organism/novelheader/NovelHeader.jsx";
import ChapterList from "../../organism/chapterlist/ChapterList.jsx";
import CommentSection from "../../organism/commentsection/CommentSection.jsx";
import LoadingState from "../../organism/loadingstate/LoadingState.jsx";
import EmptyState from "../../organism/emptystate/EmptyState.jsx";
import Button from "../../atom/button/Button.jsx";
import "./NovelProfile.css";

const NovelProfile = forwardRef(
  (
    {
      novel = null,
      chapters = [],
      comments = [],
      isLoading = false,
      notFound = false,
      onChapterSelect,
      isBookmarked = false,
      isBookmarkLoading = false,
      onToggleBookmark,
      isLoggedIn = false,
      userName = "",
      commentValue = "",
      onCommentChange,
      onSubmitComment,
      isCommentLoading = false,
      onGuestLogin,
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
      novelHeaderProps = {},
      chapterListProps = {},
      commentProps = {},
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
      "--novelprofile-gap": `${clampedGap}px`,
      backgroundColor: bgColor,
      color: textColor,
      ...style,
    };

    const combinedClasses = ["novelprofile", className].filter(Boolean).join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        <Header
          titleFirst="Nana"
          titleSecond="Novel"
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
        <main className="novelprofile__main">
          {isLoading ? (
            <LoadingState variant="text" count={4} />
          ) : notFound || !novel ? (
            <EmptyState title="Novel tidak ditemukan" description="Novel yang dicari tidak ada." />
          ) : (
            <>
              <NovelHeader
                coverSrc={novel.coverSrc}
                title={novel.title}
                badges={novel.badges}
                chapterText={novel.chapterText}
                synopsis={novel.synopsis}
                titleProps={{ textColor }}
                infoProps={{ textColor }}
                synopsisTitleProps={{ textColor }}
                synopsisProps={{ textColor }}
                badgeProps={{ bgColor: accentColor, textColor: "#111827" }}
                {...novelHeaderProps}
              />
              <div className="novelprofile__bookmark">
                <Button
                  bgColor={isBookmarked ? accentColor : "#26262f"}
                  textColor={isBookmarked ? "#111827" : textColor}
                  onClick={onToggleBookmark}
                  disabled={isBookmarkLoading}
                >
                  {isBookmarked ? "Hapus Bookmark" : "Bookmark"}
                </Button>
              </div>
              <ChapterList
                title="Daftar Chapter"
                chapters={chapters}
                onSelect={onChapterSelect}
                titleProps={{ textColor }}
                itemProps={{ textColor }}
                timeProps={{ textColor }}
                {...chapterListProps}
              />
              <CommentSection
                title="Komentar"
                countText={`${comments.length} komentar`}
                comments={comments}
                isLoggedIn={isLoggedIn}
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
                {...commentProps}
              />
            </>
          )}
        </main>
        <Footer
          titleFirst="Nana"
          titleSecond="Novel"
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

NovelProfile.displayName = "NovelProfile";

export default NovelProfile;
