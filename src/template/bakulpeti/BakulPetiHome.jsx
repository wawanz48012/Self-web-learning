import React, { forwardRef } from "react";
import Header from "../../organism/header/Header.jsx";
import Footer from "../../organism/footer/Footer.jsx";
import ProductCarousel from "../../molecule/productcarousel/ProductCarousel.jsx";
import ProductList from "../../organism/productlist/ProductList.jsx";
import Pagination from "../../organism/pagination/Pagination.jsx";
import TabNavigation from "../../organism/tabnavigation/TabNavigation.jsx";
import LoadingState from "../../organism/loadingstate/LoadingState.jsx";
import "./BakulPetiHome.css";

const BakulPetiHome = forwardRef(
  (
    {
      base = {},
      products = [],
      featuredProducts = [],
      onFeaturedClick,
      isLoading = false,
      searchValue = "",
      onSearchChange,
      onSearch,
      categories = [],
      activeCategory = "",
      onCategoryChange,
      currentPage = 1,
      totalPages = 1,
      onPageChange,
      onProductClick,
      isLoggedIn = false,
      userName = "",
      onLogin,
      onLogout,
      onLogoClick,
      accentColor = "#38bdf8",
      bgColor = "#ffffff",
      textColor = "#111827",
      headerProps = {},
      footerProps = {},
      listProps = {},
      gap = 24,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(64, Math.max(0, Number(gap) || 0));

    const pageStyle = {
      "--bakulpetihome-gap": `${clampedGap}px`,
      backgroundColor: bgColor,
      color: textColor,
      ...style,
    };

    const combinedClasses = ["bakulpetihome", className].filter(Boolean).join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        <Header
          titleFirst="Bakul"
          titleSecond="Peti"
          firstColor={accentColor}
          secondColor={textColor}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          onSearch={onSearch}
          searchPlaceholder="Cari peti..."
          isLoggedIn={isLoggedIn}
          userName={userName}
          onLogin={onLogin}
          onLogout={onLogout}
          onLogoClick={onLogoClick}
          searchProps={{ buttonProps: { bgColor: accentColor, textColor: "#ffffff" } }}
          buttonProps={{ bgColor: accentColor, textColor: "#ffffff" }}
          {...headerProps}
        />
        <main className="bakulpetihome__main">
          {featuredProducts.length > 0 ? (
            <ProductCarousel
              products={featuredProducts}
              onProductClick={onFeaturedClick || onProductClick}
              accentColor={accentColor}
              surfaceColor={base.surface || "#f3f4f6"}
              textColor={textColor}
              badgeProps={{ bgColor: accentColor, textColor: "#ffffff" }}
            />
          ) : null}
          {categories.length > 0 ? (
            <div className="bakulpetihome__categories">
              <TabNavigation
                tabs={[
                  { label: "Semua", value: "" },
                  ...categories.map((category) => ({ label: category, value: category })),
                ]}
                activeValue={activeCategory}
                onChange={onCategoryChange}
                size="sm"
                buttonProps={{ bgColor: base.surface || "#f3f4f6", textColor }}
                activeButtonProps={{ bgColor: accentColor, textColor: "#ffffff" }}
              />
            </div>
          ) : null}
          {isLoading ? (
            <LoadingState variant="list" count={3} theme="light" />
          ) : (
            <ProductList
              title="Katalog Peti Kayu"
              products={products}
              onProductClick={onProductClick}
              emptyTitle="Belum ada produk"
              emptyDescription="Produk yang dicari tidak ditemukan."
              titleProps={{ textColor }}
              productProps={{ titleProps: { textColor }, specProps: { textColor }, priceProps: { textColor } }}
              emptyProps={{ titleProps: { textColor }, descriptionProps: { textColor } }}
              pagination={
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={onPageChange}
                  activeButtonProps={{ bgColor: accentColor, textColor: "#ffffff" }}
                />
              }
              {...listProps}
            />
          )}
        </main>
        <Footer
          titleFirst="Bakul"
          titleSecond="Peti"
          firstColor={accentColor}
          secondColor={textColor}
          description="Katalog peti kayu UMKM lokal — login untuk membuka kontak penjual."
          copyrightText="© 2026 Bakul Peti"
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

BakulPetiHome.displayName = "BakulPetiHome";

export default BakulPetiHome;
