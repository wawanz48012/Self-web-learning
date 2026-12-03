import React, { forwardRef, useEffect, useState } from "react";
import Button from "../../atom/button/Button.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import Slider from "../../atom/slider/Slider.jsx";
import Text from "../../atom/text/Text.jsx";
import Navigation from "../../organism/navigation/Navigation.jsx";
import TabNavigation from "../../organism/tabnavigation/TabNavigation.jsx";
import "./DashboardTemplate.css";

const WEB_LINKS = [
  { label: "NanaNovel", value: "nananovel" },
  { label: "Bakul Peti", value: "bakulpeti" },
  { label: "Profil Admin", value: "profiladmin" },
];

const BIG_TABS = [
  { label: "Management", value: "management" },
  { label: "Web Builder", value: "webbuilder" },
];

const THEME_COLORS = ["#f97316", "#facc15", "#2563eb", "#16a34a", "#8b5cf6", "#ff1493", "#dc2626", "#22d3ee"];

const BASE_THEMES = [
  { value: "hitam", label: "Hitam", bg: "#0b0b0f", surface: "#26262f", panel: "#1c1c24", canvas: "#121216", text: "#f9fafb", muted: "#9ca3af", border: "#374151" },
  { value: "abugelap", label: "Abu-abu Gelap", bg: "#232329", surface: "#34343e", panel: "#2c2c34", canvas: "#1f1f26", text: "#f9fafb", muted: "#b6bcc7", border: "#4b4b57" },
  { value: "putih", label: "Putih", bg: "#ffffff", surface: "#f3f4f6", panel: "#ffffff", canvas: "#f9fafb", text: "#111827", muted: "#6b7280", border: "#d1d5db" },
  { value: "cream", label: "Cream Terang", bg: "#faf6ee", surface: "#f1e9d8", panel: "#fffdf7", canvas: "#f7f1e3", text: "#3f3428", muted: "#8a7a63", border: "#e3d5bd" },
];

const gearIconSvg = (color) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${color}" d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>`
  );

const DashboardTemplate = forwardRef(
  (
    {
      logoIcon = null,
      logoSvg = "",
      logoAlt = "",
      title = "Dashboard",
      activeWeb = "nananovel",
      onWebChange,
      logoutIcon = null,
      logoutText = "Logout",
      onLogout,
      activeTab = "management",
      onTabChange,
      themeColor = "#f97316",
      baseColor = "hitam",
      pageSize = 6,
      showPageSize = true,
      onApplyTheme,
      themeColors = THEME_COLORS,
      baseThemes = BASE_THEMES,
      showTheme = true,
      subTabs = [],
      activeSubTab = "",
      onSubTabChange,
      bgColor = "",
      children = null,
      logoProps = {},
      titleProps = {},
      navigationProps = {},
      logoutProps = {},
      bigTabProps = {},
      subTabProps = {},
      dividerProps = {},
      gap = 20,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const [themeOpen, setThemeOpen] = useState(false);
    const [pendingTheme, setPendingTheme] = useState(themeColor);
    const [pendingBase, setPendingBase] = useState(baseColor);
    const clampedPageSize = Math.min(24, Math.max(1, Math.round(Number(pageSize) || 6)));
    const [pendingPageSize, setPendingPageSize] = useState(clampedPageSize);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
      if (!menuOpen) {
        return undefined;
      }
      const handleOutside = (event) => {
        if (!event.target.closest(".dashboard__nav-wrap") && !event.target.closest(".dashboard__menu-button")) {
          setMenuOpen(false);
        }
      };
      document.addEventListener("click", handleOutside);
      return () => document.removeEventListener("click", handleOutside);
    }, [menuOpen]);

    const handleWebChange = (value) => {
      setMenuOpen(false);
      if (onWebChange) {
        onWebChange(value);
      }
    };

    const handleLogout = () => {
      setMenuOpen(false);
      if (onLogout) {
        onLogout();
      }
    };

    const basePreset = baseThemes.find((entry) => entry.value === baseColor) || baseThemes[0] || BASE_THEMES[0];
    const pendingPreset = baseThemes.find((entry) => entry.value === pendingBase) || basePreset;

    const handleToggleTheme = () => {
      if (!themeOpen) {
        setPendingTheme(themeColor);
        setPendingBase(baseColor);
        setPendingPageSize(clampedPageSize);
      }
      setThemeOpen(!themeOpen);
    };

    const handleApplyTheme = () => {
      if (onApplyTheme) {
        onApplyTheme(pendingTheme, pendingBase, pendingPageSize);
      }
      setThemeOpen(false);
    };

    const pageStyle = {
      "--dashboard-gap": `${clampedGap}px`,
      "--dashboard-surface-color": basePreset.surface,
      "--dashboard-panel-color": basePreset.panel,
      "--dashboard-text-color": basePreset.text,
      "--dashboard-muted-color": basePreset.muted,
      "--dashboard-border-color": basePreset.border,
      backgroundColor: bgColor || basePreset.bg,
      ...style,
    };

    const combinedClasses = ["dashboard", className].filter(Boolean).join(" ");

    return (
      <div ref={ref} className={combinedClasses} style={pageStyle} {...props}>
        <header className="dashboard__header">
          <div className="dashboard__brand">
            <Button
              shape="circle"
              size="lg"
              bgTransparency={100}
              iconSvg={logoSvg || gearIconSvg(themeColor)}
              iconAlt={logoAlt}
              leftIcon={logoIcon}
              {...logoProps}
            />
            <Text as="span" size="lg" bold textColor={basePreset.text} {...titleProps}>
              {title}
            </Text>
          </div>
          <Button
            className="dashboard__menu-button"
            shape="circle"
            size="lg"
            bgColor={basePreset.surface}
            textColor={basePreset.text}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu navigasi"
            aria-expanded={menuOpen}
          >
            ≡
          </Button>
          <div className={menuOpen ? "dashboard__nav-wrap dashboard__nav-wrap--open" : "dashboard__nav-wrap"}>
            <Navigation
              links={WEB_LINKS}
              activeValue={activeWeb}
              onNavigate={handleWebChange}
              buttonProps={{ size: "lg", bgTransparency: 0, bgColor: basePreset.surface, textColor: basePreset.text, radius: 999 }}
              activeButtonProps={{ size: "lg", bgTransparency: 0, bgColor: themeColor, textColor: "#ffffff", radius: 999 }}
              {...navigationProps}
            />
            <span className="dashboard__nav-divider" />
            <Button
              shape="rectangle"
              radius={999}
              bgColor="#dc2626"
              textColor="#ffffff"
              leftIcon={logoutIcon}
              onClick={handleLogout}
              aria-label={logoutText}
              {...logoutProps}
            >
              {logoutIcon ? null : logoutText}
            </Button>
          </div>
        </header>
        <Divider thickness={2} color={basePreset.border} {...dividerProps} />
        <div className="dashboard__tabs-row">
          <TabNavigation
            tabs={BIG_TABS}
            activeValue={activeTab}
            onChange={onTabChange}
            size="lg"
            buttonProps={{ bgColor: basePreset.surface, textColor: basePreset.text }}
            activeButtonProps={{ bgColor: themeColor, textColor: "#ffffff" }}
            {...bigTabProps}
          />
          {showTheme ? (
            <div className="dashboard__theme">
              <Button
                size="lg"
                bgColor={themeOpen ? themeColor : basePreset.surface}
                textColor={themeOpen ? "#ffffff" : basePreset.text}
                onClick={handleToggleTheme}
              >
                Tema
              </Button>
              {themeOpen ? (
                <div className="dashboard__theme-panel">
                  <Text as="span" size="sm" bold textColor={basePreset.text}>
                    Warna Dasar
                  </Text>
                  <div className="dashboard__theme-palette">
                    {baseThemes.map((entry) => (
                      <Button
                        key={entry.value}
                        size="sm"
                        shape="circle"
                        bgColor={entry.bg}
                        textColor="#ffffff"
                        className={
                          pendingBase === entry.value
                            ? "dashboard__theme-swatch dashboard__theme-swatch--selected"
                            : "dashboard__theme-swatch"
                        }
                        onClick={() => setPendingBase(entry.value)}
                      >
                        {""}
                      </Button>
                    ))}
                  </div>
                  <Text as="span" size="sm" textColor={basePreset.muted}>
                    {pendingPreset.label}
                  </Text>
                  <Text as="span" size="sm" bold textColor={basePreset.text}>
                    Warna Aksen
                  </Text>
                  <div className="dashboard__theme-palette">
                    {themeColors.map((color) => (
                      <Button
                        key={color}
                        size="sm"
                        shape="circle"
                        bgColor={color}
                        textColor="#ffffff"
                        className={
                          pendingTheme === color
                            ? "dashboard__theme-swatch dashboard__theme-swatch--selected"
                            : "dashboard__theme-swatch"
                        }
                        onClick={() => setPendingTheme(color)}
                      >
                        {""}
                      </Button>
                    ))}
                  </div>
                  <Text as="span" size="sm" textColor={basePreset.muted}>
                    {pendingTheme}
                  </Text>
                  {showPageSize ? (
                    <>
                      <Text as="span" size="sm" bold textColor={basePreset.text}>
                        Item per Halaman
                      </Text>
                      <Slider
                        value={pendingPageSize}
                        min={1}
                        max={24}
                        step={1}
                        onChange={(event) => setPendingPageSize(Number(event.target.value))}
                        aria-label="Item per Halaman"
                      />
                      <Text as="span" size="sm" textColor={basePreset.muted}>
                        {pendingPageSize}
                      </Text>
                    </>
                  ) : null}
                  <Button fullWidth bgColor={pendingTheme} textColor="#ffffff" onClick={handleApplyTheme}>
                    Apply
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
        {subTabs.length > 0 ? (
          <TabNavigation
            tabs={subTabs}
            activeValue={activeSubTab}
            onChange={onSubTabChange}
            size="sm"
            {...subTabProps}
          />
        ) : null}
        <main className="dashboard__content">{children}</main>
      </div>
    );
  }
);

DashboardTemplate.displayName = "DashboardTemplate";

export { BASE_THEMES, THEME_COLORS };
export default DashboardTemplate;
