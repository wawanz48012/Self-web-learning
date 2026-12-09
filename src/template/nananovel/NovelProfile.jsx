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
import Icon from "../../atom/icon/Icon.jsx";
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
    const [activeTab, setActiveTab] = useState("chapters");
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
          { label: "Chapter", value: String(novel.chapterCount ?? chapters.length), icon: "book" },
          { label: "Views", value: Number(novel.views || 0).toLocaleString("id-ID"), icon: "eye" },
          { label: "Status", value: novel.status || "Ongoing", icon: "flame" },
          { label: "Tahun Rilis", value: novel.releaseYear ? String(novel.releaseYear) : "-", icon: "list" },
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
              <div className="novelprofile__hero" style={novel.coverSrc ? { "--novelprofile-cover": `url(${novel.coverSrc})` } : undefined}>
              <NovelHeader
                coverSrc={novel.coverSrc}
                title={novel.title}
                badges={novel.badges}
                chapterText={novel.author ? `oleh ${novel.author}` : ""}
                synopsisTitle=""
                synopsis=""
                titleProps={{ textColor }}
                infoProps={{ textColor }}
                synopsisTitleProps={{ textColor }}
                synopsisProps={{ textColor }}
                badgeProps={{ bgColor: accentColor, textColor: "#111827" }}
                {...novelHeaderProps}
              />
              </div>
              <div className="novelprofile__metadata">
                {metadataItems.map((item) => (
                  <div key={item.label} className="novelprofile__metadata-item">
                    <Icon name={item.icon} size={22} color={accentColor} />
                    <span className="novelprofile__metadata-text">
                      <Text as="span" size="lg" bold={true} content={item.value} textColor={accentColor} />
                      <Text as="span" size="sm" content={item.label} textColor="#9ca3af" />
                    </span>
                  </div>
                ))}
              </div>
              <div className="novelprofile__actions">
                <button type="button" className="novelprofile__read" style={{ backgroundColor: accentColor }} disabled={firstChapterNumber === null} onClick={() => onChapterSelect && onChapterSelect(firstChapterNumber)}>
                  <span className="novelprofile__read-main"><Icon name="play" size={18} color="#111827" /> Mulai Baca</span>
                  <span className="novelprofile__read-sub">Chapter {firstChapterNumber ?? 1}</span>
                </button>
                <div className="novelprofile__actions-row">
                  <button type="button" className="novelprofile__action-dark" disabled={lastChapterNumber === null} onClick={() => onChapterSelect && onChapterSelect(lastChapterNumber)}>
                    <Icon name="list" size={18} color={accentColor} /> Chapter Terakhir
                  </button>
                  <button type="button" className="novelprofile__action-dark" onClick={onToggleBookmark} disabled={isBookmarkLoading}>
                    <Icon name="bookmark" size={18} color={accentColor} /> {isBookmarked ? "Hapus Bookmark" : "Bookmark"}
                  </button>
                </div>
              </div>
              <div className="novelprofile__tabs">
                <button type="button" className={activeTab === "chapters" ? "novelprofile__tab novelprofile__tab--active" : "novelprofile__tab"} style={activeTab === "chapters" ? { backgroundColor: accentColor } : undefined} onClick={() => setActiveTab("chapters")}>
                  <Icon name="list" size={17} /> Chapter ({chapters.length})
                </button>
                <button type="button" className={activeTab === "synopsis" ? "novelprofile__tab novelprofile__tab--active" : "novelprofile__tab"} style={activeTab === "synopsis" ? { backgroundColor: accentColor } : undefined} onClick={() => setActiveTab("synopsis")}>
                  <Icon name="book" size={17} /> Sinopsis
                </button>
                <button type="button" className={activeTab === "comments" ? "novelprofile__tab novelprofile__tab--active" : "novelprofile__tab"} style={activeTab === "comments" ? { backgroundColor: accentColor } : undefined} onClick={() => setActiveTab("comments")}>
                  <Icon name="message" size={17} /> Komentar ({comments.length})
                </button>
              </div>
              {activeTab === "synopsis" ? (
                <div className="novelprofile__synopsis-card">
                  <Text as="p" size="md" content={shownSynopsis} textColor={textColor} />
                  {isSynopsisLong ? (
                    <Button size="sm" bgTransparency={100} textColor={accentColor} onClick={() => setIsSynopsisOpen((current) => !current)}>
                      {isSynopsisOpen ? "Tutup" : "Lihat Selengkapnya"}
                    </Button>
                  ) : null}
                </div>
              ) : null}
              {activeTab === "chapters" ? (
              <ChapterList
                title="Daftar Chapter"
                chapters={chapters}
                onSelect={onChapterSelect}
                titleProps={{ textColor }}
                itemProps={{ textColor }}
                timeProps={{ textColor }}
                coverSrc={novel.coverSrc}
                {...chapterListProps}
              />
              ) : null}
              {activeTab === "comments" ? (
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
              ) : null}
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
