import React, { forwardRef } from "react";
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
              bgColor="#f97316"
              iconSvg={logoSvg}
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
            buttonProps={{ bgTransparency: 0, bgColor: "#26262f", textColor: "#f9fafb", radius: 999 }}
            activeButtonProps={{ bgTransparency: 0, bgColor: "#f97316", textColor: "#ffffff", radius: 999 }}
            {...navigationProps}
          />
          <Button
            shape="rectangle"
            radius={999}
            bgColor="#26262f"
            textColor="#f9fafb"
            leftIcon={logoutIcon}
            onClick={onLogout}
            aria-label={logoutText}
            {...logoutProps}
          >
            {logoutIcon ? null : logoutText}
          </Button>
        </header>
        <Divider thickness={2} {...dividerProps} />
        <TabNavigation
          tabs={BIG_TABS}
          activeValue={activeTab}
          onChange={onTabChange}
          size="lg"
          buttonProps={{ bgColor: "#26262f", textColor: "#f9fafb" }}
          activeButtonProps={{ bgColor: "#f97316", textColor: "#ffffff" }}
          {...bigTabProps}
        />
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
