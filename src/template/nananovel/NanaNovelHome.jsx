import React, { forwardRef } from "react";
import Header from "../../organism/header/Header.jsx";
import Footer from "../../organism/footer/Footer.jsx";
import NovelGrid from "../../organism/novelgrid/NovelGrid.jsx";
import Pagination from "../../organism/pagination/Pagination.jsx";
import LoadingState from "../../organism/loadingstate/LoadingState.jsx";
import PageRenderer from "../../organism/webbuilder/PageRenderer.jsx";
import "./NanaNovelHome.css";

const NanaNovelHome = forwardRef(
  (
    {
      pageDocument = null,
      renderItem,
      entryFor,
      base = {},
      novels = [],
      isLoading = false,
      searchValue = "",
      onSearchChange,
      onSearch,
      currentPage = 1,
      totalPages = 1,
      onPageChange,
      onNovelClick,
      isLoggedIn = false,
      userName = "",
      onLogin,
      onLogout,
      onLogoClick,
      accentColor = "#facc15",
      bgColor = "#0b0b0f",
      textColor = "#f9fafb",
      headerProps = {},
      footerProps = {},
      gridProps = {},
      gap = 24,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(64, Math.max(0, Number(gap) || 0));
    const hasDocument =
      pageDocument &&
      ((pageDocument.body && pageDocument.body.items && pageDocument.body.items.length > 0) ||
        (pageDocument.header && pageDocument.header.items && pageDocument.header.items.length > 0) ||
        (pageDocument.footer && pageDocument.footer.items && pageDocument.footer.items.length > 0));

    const pageStyle = {
      "--nananovelhome-gap": `${clampedGap}px`,
      backgroundColor: bgColor,
      color: textColor,
      ...style,
    };

    const combinedClasses = ["nananovelhome", className].filter(Boolean).join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        <Header
          titleFirst="Nana"
          titleSecond="Novel"
          firstColor={accentColor}
          secondColor={textColor}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          onSearch={onSearch}
          searchPlaceholder="Cari novel..."
          isLoggedIn={isLoggedIn}
          userName={userName}
          onLogin={onLogin}
          onLogout={onLogout}
          onLogoClick={onLogoClick}
          {...headerProps}
        />
        <main className="nananovelhome__main">
          {hasDocument ? (
            <PageRenderer document={pageDocument} renderItem={renderItem} entryFor={entryFor} base={base} />
          ) : null}
          {isLoading ? (
            <LoadingState variant="grid" count={6} />
          ) : (
            <NovelGrid
              title="Daftar Novel"
              novels={novels}
              onNovelClick={onNovelClick}
              emptyTitle="Belum ada novel"
              emptyDescription="Novel yang dicari tidak ditemukan."
              titleProps={{ textColor }}
              novelProps={{ titleProps: { textColor }, infoProps: { textColor } }}
              emptyProps={{ titleProps: { textColor }, descriptionProps: { textColor } }}
              pagination={
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={onPageChange}
                  activeButtonProps={{ bgColor: accentColor, textColor: "#111827" }}
                />
              }
              {...gridProps}
            />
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

NanaNovelHome.displayName = "NanaNovelHome";

export default NanaNovelHome;
