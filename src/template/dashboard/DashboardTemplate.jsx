import React, { forwardRef, useState } from "react";
import Button from "../../atom/button/Button.jsx";
import Divider from "../../atom/divider/Divider.jsx";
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
      onApplyTheme,
      themeColors = THEME_COLORS,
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

    const handleToggleTheme = () => {
      if (!themeOpen) {
        setPendingTheme(themeColor);
      }
      setThemeOpen(!themeOpen);
    };

    const handleApplyTheme = () => {
      if (onApplyTheme) {
        onApplyTheme(pendingTheme);
      }
      setThemeOpen(false);
    };

    const pageStyle = {
      "--dashboard-gap": `${clampedGap}px`,
      ...(bgColor ? { backgroundColor: bgColor } : {}),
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
            <Text as="span" size="lg" bold {...titleProps}>
              {title}
            </Text>
          </div>
          <Navigation
            links={WEB_LINKS}
            activeValue={activeWeb}
            onNavigate={onWebChange}
            buttonProps={{ size: "lg", bgTransparency: 0, bgColor: "#26262f", textColor: "#f9fafb", radius: 999 }}
            activeButtonProps={{ size: "lg", bgTransparency: 0, bgColor: themeColor, textColor: "#ffffff", radius: 999 }}
            {...navigationProps}
          />
          <Button
            shape="rectangle"
            radius={999}
            bgColor="#dc2626"
            textColor="#ffffff"
            leftIcon={logoutIcon}
            onClick={onLogout}
            aria-label={logoutText}
            {...logoutProps}
          >
            {logoutIcon ? null : logoutText}
          </Button>
        </header>
        <Divider thickness={2} {...dividerProps} />
        <div className="dashboard__tabs-row">
          <TabNavigation
            tabs={BIG_TABS}
            activeValue={activeTab}
            onChange={onTabChange}
            size="lg"
            buttonProps={{ bgColor: "#26262f", textColor: "#f9fafb" }}
            activeButtonProps={{ bgColor: themeColor, textColor: "#ffffff" }}
            {...bigTabProps}
          />
          {showTheme ? (
            <div className="dashboard__theme">
              <Button
                size="lg"
                bgColor={themeOpen ? themeColor : "#26262f"}
                textColor="#ffffff"
                onClick={handleToggleTheme}
              >
                Tema
              </Button>
              {themeOpen ? (
                <div className="dashboard__theme-panel">
                  <Text as="span" size="sm" bold textColor="#f9fafb">
                    Warna Tema Web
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
                  <Text as="span" size="sm" textColor="#9ca3af">
                    {pendingTheme}
                  </Text>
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

export default DashboardTemplate;
