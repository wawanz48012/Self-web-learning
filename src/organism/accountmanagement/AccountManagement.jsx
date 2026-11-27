import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import Badge from "../../atom/badge/Badge.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import FormField from "../../molecule/formfield/FormField.jsx";
import SearchBar from "../../molecule/searchbar/SearchBar.jsx";
import "./AccountManagement.css";

const AccountManagement = forwardRef(
  (
    {
      adminName = "",
      onAdminNameChange,
      adminAvatarSrc = "",
      onChangeAvatar,
      onSaveProfile,
      isSavingProfile = false,
      profileTitle = "Profil Admin",
      searchValue = "",
      onSearchChange,
      onSearch,
      searchTitle = "Cari User",
      searchPlaceholder = "Cari username...",
      searchResults = [],
      onBan,
      onMute,
      banText = "Ban",
      muteText = "Mute",
      sanctionedUsers = [],
      sanctionTitle = "Daftar Ban / Mute",
      onUnban,
      onUnmute,
      unbanText = "Unban",
      unmuteText = "Unmute",
      bannedText = "BANNED",
      mutedText = "MUTED",
      saveText = "Simpan",
      disabled = false,
      profileTitleProps = {},
      searchTitleProps = {},
      sanctionTitleProps = {},
      avatarProps = {},
      nameFieldProps = {},
      saveButtonProps = {},
      searchProps = {},
      nameProps = {},
      roleProps = {},
      banButtonProps = {},
      muteButtonProps = {},
      unbanButtonProps = {},
      unmuteButtonProps = {},
      bannedBadgeProps = {},
      mutedBadgeProps = {},
      dividerProps = {},
      gap = 16,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const sectionStyle = {
      "--accountmanagement-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["accountmanagement", className]
      .filter(Boolean)
      .join(" ");

    return (
      <section ref={ref} className={combinedClasses} style={sectionStyle} {...props}>
        <Text as="h3" size="lg" bold {...profileTitleProps}>
          {profileTitle}
        </Text>
        <div className="accountmanagement__profile">
          <PhotoPlace
            src={adminAvatarSrc}
            alt={adminName || ""}
            shape="circle"
            diameter={56}
            {...avatarProps}
          />
          <FormField
            label="Username"
            value={adminName}
            onChange={onAdminNameChange}
            placeholder="Username admin"
            disabled={disabled}
            {...nameFieldProps}
          />
          {onChangeAvatar ? (
            <Button size="sm" onClick={onChangeAvatar}>
              Ganti Foto
            </Button>
          ) : null}
          {onSaveProfile ? (
            <Button
              isLoading={isSavingProfile}
              disabled={disabled}
              onClick={onSaveProfile}
              {...saveButtonProps}
            >
              {saveText}
            </Button>
          ) : null}
        </div>
        <Divider thickness={1} {...dividerProps} />
        <Text as="h3" size="lg" bold {...searchTitleProps}>
          {searchTitle}
        </Text>
        <SearchBar
          value={searchValue}
          onChange={onSearchChange}
          onSearch={onSearch}
          placeholder={searchPlaceholder}
          disabled={disabled}
          {...searchProps}
        />
        <div className="accountmanagement__users">
          {searchResults.map((user, index) => (
            <div key={index} className="accountmanagement__user">
              <PhotoPlace
                src={user.avatarSrc}
                alt={user.name || ""}
                shape="circle"
                diameter={36}
              />
              <div className="accountmanagement__user-body">
                <Text as="span" bold {...nameProps}>
                  {user.name}
                </Text>
                {user.roleText ? (
                  <Text as="span" size="sm" {...roleProps}>
                    {user.roleText}
                  </Text>
                ) : null}
              </div>
              <div className="accountmanagement__user-actions">
                {onMute ? (
                  <Button
                    size="sm"
                    bgTransparency={100}
                    onClick={() => onMute(user)}
                    {...muteButtonProps}
                  >
                    {muteText}
                  </Button>
                ) : null}
                {onBan ? (
                  <Button
                    size="sm"
                    bgTransparency={100}
                    onClick={() => onBan(user)}
                    {...banButtonProps}
                  >
                    {banText}
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        <Divider thickness={1} {...dividerProps} />
        <Text as="h3" size="lg" bold {...sanctionTitleProps}>
          {sanctionTitle}
        </Text>
        <div className="accountmanagement__users">
          {sanctionedUsers.map((user, index) => {
            const isBanned = user.status === "banned";
            return (
              <div key={index} className="accountmanagement__user">
                <PhotoPlace
                  src={user.avatarSrc}
                  alt={user.name || ""}
                  shape="circle"
                  diameter={36}
                />
                <div className="accountmanagement__user-body">
                  <Text as="span" bold {...nameProps}>
                    {user.name}
                  </Text>
                  {isBanned ? (
                    <Badge size="sm" {...bannedBadgeProps}>
                      {bannedText}
                    </Badge>
                  ) : (
                    <Badge size="sm" {...mutedBadgeProps}>
                      {mutedText}
                    </Badge>
                  )}
                </div>
                <div className="accountmanagement__user-actions">
                  {isBanned && onUnban ? (
                    <Button
                      size="sm"
                      bgTransparency={100}
                      onClick={() => onUnban(user)}
                      {...unbanButtonProps}
                    >
                      {unbanText}
                    </Button>
                  ) : null}
                  {!isBanned && onUnmute ? (
                    <Button
                      size="sm"
                      bgTransparency={100}
                      onClick={() => onUnmute(user)}
                      {...unmuteButtonProps}
                    >
                      {unmuteText}
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }
);

AccountManagement.displayName = "AccountManagement";

export default AccountManagement;
