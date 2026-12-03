import React, { forwardRef } from "react";
import Button from "../../atom/button/Button.jsx";
import Input from "../../atom/input/Input.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Radio from "../../atom/radio/Radio.jsx";
import Slider from "../../atom/slider/Slider.jsx";
import Text from "../../atom/text/Text.jsx";
import FormField from "../../molecule/formfield/FormField.jsx";
import "./ProfileCmsForm.css";

const FONT_OPTIONS = [
  { value: "sans", label: "Sans" },
  { value: "serif", label: "Serif" },
  { value: "mono", label: "Mono" },
  { value: "comic", label: "Comic" },
];

const SECTION_TYPE_OPTIONS = [
  { value: "timeline", label: "Timeline" },
  { value: "tags", label: "Tag" },
];

const ProfileCmsForm = forwardRef(
  (
    {
      profile = {},
      onChange,
      onAddPhoto,
      onRemovePhoto,
      onPickContactIcon,
      onUploadBackground,
      onSave,
      saveText = "Simpan",
      isSaving = false,
      disabled = false,
      fieldProps = {},
      inputProps = {},
      buttonProps = {},
      photoProps = {},
      radioProps = {},
      sliderProps = {},
      titleProps = {},
      gap = 20,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));

    const formStyle = {
      "--profilecmsform-gap": `${clampedGap}px`,
      ...style,
    };

    const combinedClasses = ["profilecmsform", className].filter(Boolean).join(" ");

    const roleTags = profile.roleTags || [];
    const locationTags = profile.locationTags || [];
    const photos = profile.photos || [];
    const sections = profile.sections || [];
    const contacts = profile.contacts || [];
    const appearance = profile.appearance || {};

    const update = (changes) => {
      if (onChange) {
        onChange({ ...profile, ...changes });
      }
    };

    const updateTagList = (key, list, index, value) => {
      const next = list.map((tag, i) => (i === index ? value : tag));
      update({ [key]: next });
    };

    const removeTag = (key, list, index) => {
      update({ [key]: list.filter((tag, i) => i !== index) });
    };

    const addTag = (key, list) => {
      update({ [key]: [...list, ""] });
    };

    const updateSection = (sectionIndex, changes) => {
      const next = sections.map((section, i) =>
        i === sectionIndex ? { ...section, ...changes } : section
      );
      update({ sections: next });
    };

    const updateSectionItem = (sectionIndex, itemIndex, changes) => {
      const section = sections[sectionIndex];
      const items = (section.items || []).map((item, i) =>
        i === itemIndex ? { ...item, ...changes } : item
      );
      updateSection(sectionIndex, { items });
    };

    const removeSectionItem = (sectionIndex, itemIndex) => {
      const section = sections[sectionIndex];
      const items = (section.items || []).filter((item, i) => i !== itemIndex);
      updateSection(sectionIndex, { items });
    };

    const addSectionItem = (sectionIndex) => {
      const section = sections[sectionIndex];
      const items = [
        ...(section.items || []),
        { label: "", period: "", description: "", percent: 0 },
      ];
      updateSection(sectionIndex, { items });
    };

    const removeSection = (sectionIndex) => {
      update({ sections: sections.filter((section, i) => i !== sectionIndex) });
    };

    const addSection = () => {
      update({
        sections: [...sections, { title: "", type: "timeline", items: [] }],
      });
    };

    const updateContact = (index, changes) => {
      const next = contacts.map((contact, i) =>
        i === index ? { ...contact, ...changes } : contact
      );
      update({ contacts: next });
    };

    const removeContact = (index) => {
      update({ contacts: contacts.filter((contact, i) => i !== index) });
    };

    const addContact = () => {
      update({ contacts: [...contacts, { label: "", value: "" }] });
    };

    const updateAppearance = (changes) => {
      update({ appearance: { ...appearance, ...changes } });
    };

    const renderTagGroup = (label, key, list) => (
      <div className="profilecmsform__group">
        <Text as="span" size="sm" bold>
          {label}
        </Text>
        <div className="profilecmsform__tags">
          {list.map((tag, index) => (
            <span key={index} className="profilecmsform__tag">
              <Input
                value={tag}
                onChange={(event) =>
                  updateTagList(key, list, index, event.target.value)
                }
                placeholder="Isi tag"
                disabled={disabled}
                {...inputProps}
              />
              <Button
                size="sm"
                bgTransparency={100}
                onClick={() => removeTag(key, list, index)}
                disabled={disabled}
                {...buttonProps}
              >
                ×
              </Button>
            </span>
          ))}
          <Button
            size="sm"
            onClick={() => addTag(key, list)}
            disabled={disabled}
            {...buttonProps}
          >
            + Tag
          </Button>
        </div>
      </div>
    );

    return (
      <div ref={ref} className={combinedClasses} style={formStyle} {...props}>
        <Text as="h3" size="lg" bold {...titleProps}>
          Hero
        </Text>
        <div className="profilecmsform__row">
          <FormField
            label="Nama Baris Pertama"
            value={profile.firstName || ""}
            onChange={(event) => update({ firstName: event.target.value })}
            placeholder="Wawan"
            disabled={disabled}
            inputProps={inputProps}
            {...fieldProps}
          />
          <FormField
            label="Nama Baris Kedua"
            value={profile.lastName || ""}
            onChange={(event) => update({ lastName: event.target.value })}
            placeholder="Wijanarko"
            disabled={disabled}
            inputProps={inputProps}
            {...fieldProps}
          />
        </div>
        {renderTagGroup("Tag Bidang", "roleTags", roleTags)}
        {renderTagGroup("Tag Lokasi", "locationTags", locationTags)}
        <FormField
          label="Ringkasan"
          value={profile.summary || ""}
          onChange={(event) => update({ summary: event.target.value })}
          placeholder="Ringkasan singkat tentang diri"
          disabled={disabled}
          inputProps={{ ...inputProps, multiline: true, rows: 3, autoResize: true }}
          {...fieldProps}
        />
        <div className="profilecmsform__group">
          <Text as="span" size="sm" bold>
            Foto Tumpuk
          </Text>
          <div className="profilecmsform__photos">
            {photos.map((photo, index) => (
              <span key={index} className="profilecmsform__photo">
                <PhotoPlace
                  src={photo.src || photo}
                  alt={photo.alt || ""}
                  shape="rectangle"
                  ratio="3x4"
                  {...photoProps}
                />
                {onRemovePhoto ? (
                  <Button
                    size="sm"
                    shape="circle"
                    onClick={() => onRemovePhoto(index)}
                    disabled={disabled}
                    {...buttonProps}
                  >
                    ×
                  </Button>
                ) : null}
              </span>
            ))}
            {onAddPhoto ? (
              <Button
                size="lg"
                shape="circle"
                onClick={onAddPhoto}
                disabled={disabled}
                {...buttonProps}
              >
                +
              </Button>
            ) : null}
          </div>
        </div>
        <Text as="h3" size="lg" bold {...titleProps}>
          Bagian CV
        </Text>
        {sections.map((section, sectionIndex) => (
          <div key={sectionIndex} className="profilecmsform__section">
            <div className="profilecmsform__row">
              <Input
                value={section.title || ""}
                onChange={(event) =>
                  updateSection(sectionIndex, { title: event.target.value })
                }
                placeholder="Judul bagian"
                disabled={disabled}
                fullWidth
                {...inputProps}
              />
              <Radio
                options={SECTION_TYPE_OPTIONS}
                value={section.type || "timeline"}
                onChange={(value) => updateSection(sectionIndex, { type: value })}
                layout="horizontal"
                disabled={disabled}
                {...radioProps}
              />
              <Button
                size="sm"
                bgTransparency={100}
                onClick={() => removeSection(sectionIndex)}
                disabled={disabled}
                {...buttonProps}
              >
                Hapus Bagian
              </Button>
            </div>
            {(section.items || []).map((item, itemIndex) => (
              <div key={itemIndex} className="profilecmsform__item">
                <div className="profilecmsform__row">
                  <Input
                    value={item.label || ""}
                    onChange={(event) =>
                      updateSectionItem(sectionIndex, itemIndex, {
                        label: event.target.value,
                      })
                    }
                    placeholder="Nama pengalaman / keahlian"
                    disabled={disabled}
                    fullWidth
                    {...inputProps}
                  />
                  {section.type === "timeline" ? (
                    <Input
                      value={item.period || ""}
                      onChange={(event) =>
                        updateSectionItem(sectionIndex, itemIndex, {
                          period: event.target.value,
                        })
                      }
                      placeholder="Periode"
                      disabled={disabled}
                      {...inputProps}
                    />
                  ) : null}
                  <Button
                    size="sm"
                    bgTransparency={100}
                    onClick={() => removeSectionItem(sectionIndex, itemIndex)}
                    disabled={disabled}
                    {...buttonProps}
                  >
                    Hapus
                  </Button>
                </div>
                <Input
                  value={item.description || ""}
                  onChange={(event) =>
                    updateSectionItem(sectionIndex, itemIndex, {
                      description: event.target.value,
                    })
                  }
                  placeholder="Jobdesk / keterangan"
                  multiline
                  rows={3}
                  autoResize
                  fullWidth
                  disabled={disabled}
                  {...inputProps}
                />
                {section.type === "tags" ? (
                  <div className="profilecmsform__slider">
                    <Text as="span" size="sm" bold>
                      {`Persen Keahlian: ${Math.min(100, Math.max(0, Number(item.percent) || 0))}%`}
                    </Text>
                    <Slider
                      value={Math.min(100, Math.max(0, Number(item.percent) || 0))}
                      min={0}
                      max={100}
                      step={1}
                      onChange={(event) =>
                        updateSectionItem(sectionIndex, itemIndex, {
                          percent: Number(event.target.value),
                        })
                      }
                      disabled={disabled}
                      {...sliderProps}
                    />
                  </div>
                ) : null}
              </div>
            ))}
            <Button
              fullWidth
              bgTransparency={100}
              onClick={() => addSectionItem(sectionIndex)}
              disabled={disabled}
              {...buttonProps}
            >
              + Tambah Isi Bagian
            </Button>
          </div>
        ))}
        <Button
          fullWidth
          bgTransparency={100}
          onClick={addSection}
          disabled={disabled}
          {...buttonProps}
        >
          + Tambah Bagian
        </Button>
        <Text as="h3" size="lg" bold {...titleProps}>
          Kontak
        </Text>
        {contacts.map((contact, index) => (
          <div key={index} className="profilecmsform__row">
            <Button
              shape="circle"
              leftIcon={contact.icon}
              iconSvg={contact.iconSvg}
              iconAlt={contact.label || ""}
              onClick={() => onPickContactIcon && onPickContactIcon(index)}
              disabled={disabled}
              {...buttonProps}
            />
            <Input
              value={contact.label || ""}
              onChange={(event) =>
                updateContact(index, { label: event.target.value })
              }
              placeholder="Jenis kontak"
              disabled={disabled}
              {...inputProps}
            />
            <Input
              value={contact.value || ""}
              onChange={(event) =>
                updateContact(index, { value: event.target.value })
              }
              placeholder="Isi kontak"
              disabled={disabled}
              fullWidth
              {...inputProps}
            />
            <Button
              size="sm"
              bgTransparency={100}
              onClick={() => removeContact(index)}
              disabled={disabled}
              {...buttonProps}
            >
              Hapus
            </Button>
          </div>
        ))}
        <Button
          fullWidth
          bgTransparency={100}
          onClick={addContact}
          disabled={disabled}
          {...buttonProps}
        >
          + Tambah Kontak
        </Button>
        <Text as="h3" size="lg" bold {...titleProps}>
          Tampilan
        </Text>
        <Radio
          options={FONT_OPTIONS}
          value={appearance.fontFamily || "sans"}
          onChange={(value) => updateAppearance({ fontFamily: value })}
          layout="horizontal"
          disabled={disabled}
          {...radioProps}
        />
        <div className="profilecmsform__slider">
          <Text as="span" size="sm" bold>
            Ukuran Huruf
          </Text>
          <Slider
            value={appearance.fontSize || 16}
            min={10}
            max={32}
            onChange={(event) => updateAppearance({ fontSize: Number(event.target.value) })}
            disabled={disabled}
            {...sliderProps}
          />
        </div>
        {onUploadBackground ? (
          <Button
            fullWidth
            bgTransparency={100}
            onClick={onUploadBackground}
            disabled={disabled}
            {...buttonProps}
          >
            Upload Background SVG
          </Button>
        ) : null}
        <div className="profilecmsform__slider">
          <Text as="span" size="sm" bold>
            Size Motif
          </Text>
          <Slider
            value={appearance.bgSize || 80}
            min={16}
            max={320}
            onChange={(event) => updateAppearance({ bgSize: Number(event.target.value) })}
            disabled={disabled}
            {...sliderProps}
          />
        </div>
        <div className="profilecmsform__slider">
          <Text as="span" size="sm" bold>
            Jarak Repeat
          </Text>
          <Slider
            value={appearance.bgSpacing || 24}
            min={0}
            max={160}
            onChange={(event) => updateAppearance({ bgSpacing: Number(event.target.value) })}
            disabled={disabled}
            {...sliderProps}
          />
        </div>
        <div className="profilecmsform__slider">
          <Text as="span" size="sm" bold>
            Rotation
          </Text>
          <Slider
            value={appearance.bgRotation || 0}
            min={0}
            max={360}
            onChange={(event) => updateAppearance({ bgRotation: Number(event.target.value) })}
            disabled={disabled}
            {...sliderProps}
          />
        </div>
        <div className="profilecmsform__slider">
          <Text as="span" size="sm" bold>
            Transparency
          </Text>
          <Slider
            value={appearance.bgTransparency || 0}
            min={0}
            max={100}
            onChange={(event) => updateAppearance({ bgTransparency: Number(event.target.value) })}
            disabled={disabled}
            {...sliderProps}
          />
        </div>
        <Button
          fullWidth
          onClick={onSave}
          isLoading={isSaving}
          disabled={disabled}
          {...buttonProps}
        >
          {saveText}
        </Button>
      </div>
    );
  }
);

ProfileCmsForm.displayName = "ProfileCmsForm";

export default ProfileCmsForm;
