import React, { forwardRef, useState } from "react";
import Header from "../../organism/header/Header.jsx";
import Footer from "../../organism/footer/Footer.jsx";
import ProductHeader from "../../organism/productheader/ProductHeader.jsx";
import SellerContactBar from "../../organism/sellercontactbar/SellerContactBar.jsx";
import LoadingState from "../../organism/loadingstate/LoadingState.jsx";
import EmptyState from "../../organism/emptystate/EmptyState.jsx";
import "./ProductProfile.css";

const ProductProfile = forwardRef(
  (
    {
      product = null,
      contacts = [],
      isLoading = false,
      notFound = false,
      isLoggedIn = false,
      userName = "",
      isContactsLoading = false,
      onUnlockContacts,
      onLogin,
      onLogout,
      onLogoClick,
      onSearch,
      searchValue,
      onSearchChange,
      accentColor = "#0369a1",
      bgColor = "#ffffff",
      textColor = "#111827",
      headerProps = {},
      footerProps = {},
      productHeaderProps = {},
      contactBarProps = {},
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
      "--productprofile-gap": `${clampedGap}px`,
      backgroundColor: bgColor,
      color: textColor,
      ...style,
    };

    const combinedClasses = ["productprofile", className].filter(Boolean).join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        <Header
          titleFirst="Bakul"
          titleSecond="Peti"
          firstColor={accentColor}
          secondColor={textColor}
          searchValue={effectiveSearchValue}
          onSearchChange={handleSearchChange}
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
        <main className="productprofile__main">
          {isLoading ? (
            <LoadingState variant="text" count={4} theme="light" />
          ) : notFound || !product ? (
            <EmptyState title="Produk tidak ditemukan" description="Produk yang dicari tidak ada." />
          ) : (
            <ProductHeader
              photos={product.photos}
              name={product.name}
              stockText={product.stockText}
              length={product.length}
              width={product.width}
              height={product.height}
              priceText={product.priceText}
              description={product.description}
              titleProps={{ textColor }}
              infoProps={{ textColor }}
              priceProps={{ textColor }}
              descriptionTitleProps={{ textColor }}
              descriptionProps={{ textColor }}
              contact={
                <SellerContactBar
                  isLoggedIn={isLoggedIn}
                  contactItems={contacts}
                  lockedText="Buka Kontak Penjual"
                  isLoading={isContactsLoading}
                  onLockedClick={onUnlockContacts}
                  labelProps={{ textColor }}
                  valueProps={{ textColor }}
                  buttonProps={{ bgColor: accentColor, textColor: "#ffffff" }}
                  {...contactBarProps}
                />
              }
              {...productHeaderProps}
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

ProductProfile.displayName = "ProductProfile";

export default ProductProfile;
