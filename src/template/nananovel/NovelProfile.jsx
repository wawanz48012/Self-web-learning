import React, { forwardRef, useState } from "react";
import Header from "../../organism/header/Header.jsx";
import Footer from "../../organism/footer/Footer.jsx";
import NovelHeader from "../../organism/novelheader/NovelHeader.jsx";
import ChapterList from "../../organism/chapterlist/ChapterList.jsx";
import CommentSection from "../../organism/commentsection/CommentSection.jsx";
import LoadingState from "../../organism/loadingstate/LoadingState.jsx";
import EmptyState from "../../organism/emptystate/EmptyState.jsx";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import "./NovelProfile.css";

const SYNOPSIS_LIMIT = 280;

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
      userStatus = "active",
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
    const [isSynopsisOpen, setIsSynopsisOpen] = useState(false);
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

    const fullSynopsis = novel ? novel.synopsis || "" : "";
    const isSynopsisLong = fullSynopsis.length > SYNOPSIS_LIMIT;
    const shownSynopsis =
      isSynopsisLong && !isSynopsisOpen ? `${fullSynopsis.slice(0, SYNOPSIS_LIMIT).trimEnd()}…` : fullSynopsis;

    const chapterNumbers = chapters.map((chapter) => Number(chapter.value)).filter((value) => Number.isFinite(value));
    const firstChapterNumber = chapterNumbers.length > 0 ? Math.min(...chapterNumbers) : null;
    const lastChapterNumber = chapterNumbers.length > 0 ? Math.max(...chapterNumbers) : null;

    const metadataItems = novel
      ? [
          { label: "Penulis", value: novel.author || "-" },
          { label: "Tahun Rilis", value: novel.releaseYear ? String(novel.releaseYear) : "-" },
          { label: "Status", value: novel.status || "Ongoing" },
          { label: "Jumlah Chapter", value: String(novel.chapterCount ?? chapters.length) },
          { label: "Views", value: Number(novel.views || 0).toLocaleString("id-ID") },
        ]
      : [];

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
                synopsis={shownSynopsis}
                titleProps={{ textColor }}
                infoProps={{ textColor }}
                synopsisTitleProps={{ textColor }}
                synopsisProps={{ textColor }}
                badgeProps={{ bgColor: accentColor, textColor: "#111827" }}
                {...novelHeaderProps}
              />
              {isSynopsisLong ? (
                <div className="novelprofile__synopsis-toggle">
                  <Button
                    size="sm"
                    bgTransparency={100}
                    textColor={accentColor}
                    onClick={() => setIsSynopsisOpen((current) => !current)}
                  >
                    {isSynopsisOpen ? "Tutup" : "Lihat Selengkapnya"}
                  </Button>
                </div>
              ) : null}
              <div className="novelprofile__metadata">
                {metadataItems.map((item) => (
                  <div key={item.label} className="novelprofile__metadata-item">
                    <Text as="span" size="sm" content={item.label} textColor={textColor} />
                    <Text as="span" size="md" bold={true} content={item.value} textColor={textColor} />
                  </div>
                ))}
              </div>
              <div className="novelprofile__actions">
                <Button
                  bgColor={accentColor}
                  textColor="#111827"
                  disabled={firstChapterNumber === null}
                  onClick={() => onChapterSelect && onChapterSelect(firstChapterNumber)}
                >
                  Mulai dari Chapter 1
                </Button>
                <Button
                  bgColor={accentColor}
                  textColor="#111827"
                  disabled={lastChapterNumber === null}
                  onClick={() => onChapterSelect && onChapterSelect(lastChapterNumber)}
                >
                  Chapter Terakhir
                </Button>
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
                {...commentProps}
              />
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

NovelProfile.displayName = "NovelProfile";

export default NovelProfile;
