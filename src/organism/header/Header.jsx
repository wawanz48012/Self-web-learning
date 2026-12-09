import React, { forwardRef, useState } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import SearchBar from "../../molecule/searchbar/SearchBar.jsx";
import Icon from "../../atom/icon/Icon.jsx";
import "./Header.css";

const Header = forwardRef(
  (
    {
      logoIcon = null,
      logoSvg = "",
      logoAlt = "",
      titleFirst = "",
      titleSecond = "",
      titleSuffix = "",
      firstColor = "",
      secondColor = "",
      onLogoClick,
      navigation = null,
      searchValue = "",
      onSearchChange,
      onSearch,
      searchPlaceholder = "Cari...",
      isLoggedIn = false,
      userName = "",
      avatarSrc = "",
      loginText = "Login",
      logoutText = "Logout",
      onLogin,
      onLogout,
      showDivider = true,
      bgColor = "",
      logoProps = {},
      firstTitleProps = {},
      secondTitleProps = {},
      suffixProps = {},
      searchProps = {},
      buttonProps = {},
      avatarProps = {},
      dividerProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const headerStyle = {
      "--header-gap": `${clampedGap}px`,
      ...(bgColor ? { "--header-bg-color": bgColor } : {}),
      ...style,
    };

    const combinedClasses = ["header", className].filter(Boolean).join(" ");

    return (
      <header ref={ref} className={combinedClasses} style={headerStyle} {...props}>
        <div className="header__row">
          <div className="header__brand">
            <Button
              shape="circle"
              iconSvg={logoSvg}
              iconAlt={logoAlt}
              leftIcon={logoIcon}
              onClick={onLogoClick}
              {...logoProps}
            />
            <div className="header__title">
              <Text as="span" size="lg" bold={true} content={titleFirst} textColor={firstColor} {...firstTitleProps} />
              <Text as="span" size="lg" bold={true} content={titleSecond} textColor={secondColor} {...secondTitleProps} />
              {titleSuffix ? (
                <Text as="span" size="lg" bold={true} content={titleSuffix} textColor={secondColor} className="title-suffix" {...suffixProps} />
              ) : null}
            </div>
          </div>
          {navigation}
          <div className={isSearchOpen ? "header__search header__search--open" : "header__search"}>
            <button type="button" className="header__search-toggle" onClick={() => setIsSearchOpen((current) => !current)} aria-label="Cari">
              <Icon name={isSearchOpen ? "x" : "search"} size={20} color="currentColor" />
            </button>
            <SearchBar
              value={searchValue}
              onChange={onSearchChange}
              onSearch={onSearch}
              placeholder={searchPlaceholder}
              {...searchProps}
            />
          </div>
          <div className="header__auth">
            {isLoggedIn ? (
              <>
                <PhotoPlace src={avatarSrc} alt={userName} shape="circle" diameter={36} {...avatarProps} />
                <Text as="span" size="sm" bold={true} content={userName} />
                <Button onClick={onLogout} aria-label={logoutText} {...buttonProps}>
                  <Icon name="user" size={18} color="currentColor" />
                  <span className="header__auth-text">{logoutText}</span>
                </Button>
              </>
            ) : (
              <Button onClick={onLogin} aria-label={loginText} {...buttonProps}>
                <Icon name="user" size={18} color="currentColor" />
                <span className="header__auth-text">{loginText}</span>
              </Button>
            )}
          </div>
        </div>
        {showDivider ? <Divider variant="solid" thickness={2} {...dividerProps} /> : null}
      </header>
    );
  }
);

Header.displayName = "Header";

export default Header;
