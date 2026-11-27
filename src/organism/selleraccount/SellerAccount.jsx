import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import Input from "../../atom/input/Input.jsx";
import FormField from "../../molecule/formfield/FormField.jsx";
import "./SellerAccount.css";

const SellerAccount = forwardRef(
  (
    {
      sellerName = "",
      onSellerNameChange,
      sellerAvatarSrc = "",
      onChangeAvatar,
      onSaveProfile,
      isSavingProfile = false,
      profileTitle = "Profil Penjual",
      contactItems = [],
      onContactChange,
      onAddContact,
      onRemoveContact,
      onSaveContacts,
      isSavingContacts = false,
      contactTitle = "Info Kontak Penjual",
      addContactText = "Tambah Kontak",
      saveText = "Simpan",
      saveContactsText = "Simpan Kontak",
      disabled = false,
      profileTitleProps = {},
      contactTitleProps = {},
      avatarProps = {},
      nameFieldProps = {},
      saveButtonProps = {},
      labelInputProps = {},
      valueInputProps = {},
      addButtonProps = {},
      removeButtonProps = {},
      saveContactsButtonProps = {},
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
      "--selleraccount-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["selleraccount", className].filter(Boolean).join(" ");

    const handleLabel = (index, event) => {
      if (onContactChange) {
        onContactChange(index, { ...contactItems[index], label: event.target.value });
      }
    };

    const handleValue = (index, event) => {
      if (onContactChange) {
        onContactChange(index, { ...contactItems[index], value: event.target.value });
      }
    };

    return (
      <section ref={ref} className={combinedClasses} style={sectionStyle} {...props}>
        <Text as="h3" size="lg" bold {...profileTitleProps}>
          {profileTitle}
        </Text>
        <div className="selleraccount__profile">
          <PhotoPlace
            src={sellerAvatarSrc}
            alt={sellerName || ""}
            shape="circle"
            diameter={56}
            {...avatarProps}
          />
          <FormField
            label="Nama Penjual"
            value={sellerName}
            onChange={onSellerNameChange}
            placeholder="Nama penjual"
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
        <Text as="h3" size="lg" bold {...contactTitleProps}>
          {contactTitle}
        </Text>
        <div className="selleraccount__contacts">
          {contactItems.map((item, index) => (
            <div key={index} className="selleraccount__contact">
              <Input
                value={item.label}
                onChange={(event) => handleLabel(index, event)}
                placeholder="Jenis kontak"
                disabled={disabled}
                {...labelInputProps}
              />
              <Input
                value={item.value}
                onChange={(event) => handleValue(index, event)}
                placeholder="Isi kontak"
                disabled={disabled}
                {...valueInputProps}
              />
              {onRemoveContact ? (
                <Button
                  size="sm"
                  shape="circle"
                  bgTransparency={100}
                  onClick={() => onRemoveContact(index)}
                  {...removeButtonProps}
                >
                  ×
                </Button>
              ) : null}
            </div>
          ))}
        </div>
        {onAddContact ? (
          <Button fullWidth onClick={onAddContact} {...addButtonProps}>
            {addContactText}
          </Button>
        ) : null}
        {onSaveContacts ? (
          <Button
            fullWidth
            isLoading={isSavingContacts}
            disabled={disabled}
            onClick={onSaveContacts}
            {...saveContactsButtonProps}
          >
            {saveContactsText}
          </Button>
        ) : null}
      </section>
    );
  }
);

SellerAccount.displayName = "SellerAccount";

export default SellerAccount;
