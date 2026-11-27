import React, { forwardRef, useState } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import Badge from "../../atom/badge/Badge.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import "./ProfileDropdown.css";

const ProfileDropdown = forwardRef(
  (
    {
      isLoggedIn = false,
      userName = "",
      roleText = "",
      avatarSrc = "",
      menuItems = [],
      onNavigate,
      onLogout,
      logoutText = "Logout",
      guestTitle = "Kamu belum masuk",
      guestDescription = "",
      loginText = "Masuk",
      onLogin,
      triggerIcon = null,
      loginIcon = null,
      bgColor = "",
      borderColor = "",
      radius = 12,
      triggerProps = {},
      titleProps = {},
      descriptionProps = {},
      loginButtonProps = {},
      nameProps = {},
      badgeProps = {},
      itemProps = {},
      logoutProps = {},
      dividerProps = {},
      gap = 8,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const clampedGap = Math.min(32, Math.max(0, Number(gap) || 0));
    const clampedRadius = Math.min(48, Math.max(0, Number(radius) || 0));

    const dropdownStyle = {
      "--profiledropdown-gap": `${clampedGap}px`,
      "--profiledropdown-radius": `${clampedRadius}px`,
      ...(bgColor ? { "--profiledropdown-bg-color": bgColor } : {}),
      ...(borderColor ? { "--profiledropdown-border-color": borderColor } : {}),
      ...style,
    };

    const combinedClasses = ["profiledropdown", className].filter(Boolean).join(" ");

    const toggleOpen = () => {
      setIsOpen((previous) => !previous);
    };

    const handleNavigate = (item) => {
      setIsOpen(false);
      if (onNavigate) {
        onNavigate(item.value);
      }
    };

    const handleLogin = () => {
      setIsOpen(false);
      if (onLogin) {
        onLogin();
      }
    };

    const handleLogout = () => {
      setIsOpen(false);
      if (onLogout) {
        onLogout();
      }
    };

    return (
      <div ref={ref} className={combinedClasses} style={dropdownStyle} {...props}>
        <Button
          shape="circle"
          iconSvg={isLoggedIn ? avatarSrc : ""}
          iconAlt={userName}
          leftIcon={triggerIcon}
          onClick={toggleOpen}
          {...triggerProps}
        />
        {isOpen ? (
          <div className="profiledropdown__panel">
            {isLoggedIn ? (
              <>
                <div className="profiledropdown__user">
                  <Text as="span" size="md" bold={true} content={userName} {...nameProps} />
                  {roleText ? (
                    <Badge size="sm" {...badgeProps}>
                      {roleText}
                    </Badge>
                  ) : null}
                </div>
                <Divider variant="solid" thickness={1} {...dividerProps} />
                {menuItems.map((item, index) => (
                  <Button
                    key={index}
                    size="sm"
                    bgTransparency={100}
                    leftIcon={item.icon || null}
                    onClick={() => handleNavigate(item)}
                    {...itemProps}
                  >
                    {item.label}
                  </Button>
                ))}
                <Divider variant="solid" thickness={1} {...dividerProps} />
                <Button size="sm" bgTransparency={100} onClick={handleLogout} {...logoutProps}>
                  {logoutText}
                </Button>
              </>
            ) : (
              <>
                <Text as="span" size="md" bold={true} content={guestTitle} {...titleProps} />
                {guestDescription ? <Text as="p" size="sm" content={guestDescription} {...descriptionProps} /> : null}
                <Button fullWidth={true} leftIcon={loginIcon} onClick={handleLogin} {...loginButtonProps}>
                  {loginText}
                </Button>
              </>
            )}
          </div>
        ) : null}
      </div>
    );
  }
);

ProfileDropdown.displayName = "ProfileDropdown";

export default ProfileDropdown;
