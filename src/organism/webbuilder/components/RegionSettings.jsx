import React, { useState } from "react";
import Button from "../../../atom/button/Button.jsx";
import Divider from "../../../atom/divider/Divider.jsx";
import Radio from "../../../atom/radio/Radio.jsx";
import Slider from "../../../atom/slider/Slider.jsx";
import Text from "../../../atom/text/Text.jsx";
import Toggle from "../../../atom/toggle/Toggle.jsx";
import { COLOR_FAMILIES } from "./PropsEditor.jsx";
import { clampNumber } from "../hooks/useBuilderLayout.js";

const ColorField = ({ label, value, onPick, base, disabled, textProps, buttonProps }) => {
  const [openFamily, setOpenFamily] = useState("");
  return (
    <div className="webbuilder__slider">
      <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
        {label}
      </Text>
      <div className="webbuilder__palette">
        {COLOR_FAMILIES.map((family) => {
          const familySelected =
            family.color === "" ? !value : family.shades.includes(value) || value === family.color;
          return (
            <Button
              key={family.label}
              size="sm"
              shape="circle"
              bgColor={family.color || base.border}
              bgTransparency={family.color ? 0 : 100}
              textColor={base.text}
              className={familySelected ? "webbuilder__swatch webbuilder__swatch--selected" : "webbuilder__swatch"}
              onClick={() => {
                if (family.shades.length === 0) {
                  onPick("");
                  setOpenFamily("");
                } else {
                  setOpenFamily(openFamily === family.label ? "" : family.label);
                }
              }}
              disabled={disabled}
              {...buttonProps}
            >
              {family.color ? "" : "–"}
            </Button>
          );
        })}
      </div>
      {COLOR_FAMILIES.filter((family) => openFamily === family.label && family.shades.length > 0).map((family) => (
        <div className="webbuilder__palette-shades" key={family.label}>
          {family.shades.map((shade) => (
            <Button
              key={shade}
              size="sm"
              shape="circle"
              bgColor={shade}
              textColor={base.text}
              className={value === shade ? "webbuilder__swatch webbuilder__swatch--selected" : "webbuilder__swatch"}
              onClick={() => onPick(shade)}
              disabled={disabled}
              {...buttonProps}
            >
              {""}
            </Button>
          ))}
        </div>
      ))}
      <Text as="span" size="sm" textColor={base.muted} {...textProps}>
        {value ? value : "Default"}
      </Text>
    </div>
  );
};

const RegionSettings = ({
  activeRegion,
  regions,
  onRegionChange,
  panelSliderProps,
  base,
  accentColor,
  disabled,
  textProps,
  buttonProps,
}) => {
  const updateRegion = (key, patch) => {
    onRegionChange(key, { ...regions[key], ...patch });
  };
  const updateSettings = (key, patch) => {
    updateRegion(key, { settings: { ...regions[key].settings, ...patch } });
  };
  const updatePattern = (key, patch) => {
    updateSettings(key, { pattern: { ...regions[key].settings.pattern, ...patch } });
  };
  const updateDivider = (key, patch) => {
    updateSettings(key, { divider: { ...regions[key].settings.divider, ...patch } });
  };

  const renderEnabledToggle = (key, label) => (
    <div className="webbuilder__slider" key={key}>
      <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
        {label}
      </Text>
      <Toggle
        checked={Boolean(regions[key].enabled)}
        onChange={(next) => updateRegion(key, { enabled: next })}
        onColor={accentColor}
        offColor={base.border}
        thumbColor="#ffffff"
        disabled={disabled}
      />
    </div>
  );

  if (activeRegion !== "header" && activeRegion !== "footer") {
    return (
      <div className="webbuilder__group">
        <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
          Wilayah Halaman
        </Text>
        {renderEnabledToggle("header", "Header Aktif")}
        {renderEnabledToggle("footer", "Footer Aktif")}
        <Text as="span" size="sm" textColor={base.muted} {...textProps}>
          Klik wilayah Header atau Footer di canvas untuk mengatur background, divider, dan isinya.
        </Text>
      </div>
    );
  }

  const key = activeRegion;
  const region = regions[key];
  const settings = region.settings;
  const isHeader = key === "header";
  const label = isHeader ? "Header" : "Footer";

  return (
    <div className="webbuilder__group">
      <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
        Wilayah {label}
      </Text>
      {renderEnabledToggle(key, `${label} Aktif`)}
      <div className="webbuilder__slider">
        <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
          Background
        </Text>
        <Radio
          options={[
            { value: "color", label: "Warna" },
            { value: "gradient", label: "Gradien" },
            { value: "pattern", label: "Pattern" },
          ]}
          value={settings.bgMode}
          onChange={(next) => updateSettings(key, { bgMode: next })}
          accentColor={accentColor}
          textColor={base.text}
          disabled={disabled}
        />
      </div>
      <ColorField
        label="Warna Background"
        value={settings.bgColor}
        onPick={(next) => updateSettings(key, { bgColor: next })}
        base={base}
        disabled={disabled}
        textProps={textProps}
        buttonProps={buttonProps}
      />
      {settings.bgMode === "gradient" ? (
        <>
          <ColorField
            label="Warna Gradien 2"
            value={settings.gradientColor2}
            onPick={(next) => updateSettings(key, { gradientColor2: next })}
            base={base}
            disabled={disabled}
            textProps={textProps}
            buttonProps={buttonProps}
          />
          <div className="webbuilder__slider">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Arah Gradien
            </Text>
            <Radio
              options={[
                { value: "horizontal", label: "Horizontal" },
                { value: "vertical", label: "Vertikal" },
                { value: "diagonal", label: "Diagonal" },
              ]}
              value={settings.gradientDirection}
              onChange={(next) => updateSettings(key, { gradientDirection: next })}
              accentColor={accentColor}
              textColor={base.text}
              disabled={disabled}
            />
          </div>
        </>
      ) : null}
      {settings.bgMode === "pattern" ? (
        <>
          <div className="webbuilder__slider">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Pola Pattern
            </Text>
            <Radio
              options={[
                { value: "circuit", label: "Circuit" },
                { value: "garis", label: "Garis" },
                { value: "titik", label: "Titik" },
              ]}
              value={settings.pattern.kind}
              onChange={(next) => updatePattern(key, { kind: next })}
              accentColor={accentColor}
              textColor={base.text}
              disabled={disabled}
            />
          </div>
          <div className="webbuilder__slider">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Ukuran Pattern
            </Text>
            <Slider
              value={clampNumber(settings.pattern.size, 8, 64, 24)}
              min={8}
              max={64}
              onChange={(event) => updatePattern(key, { size: Number(event.target.value) })}
              disabled={disabled}
              {...panelSliderProps}
            />
          </div>
          <div className="webbuilder__slider">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Jarak Repeat
            </Text>
            <Slider
              value={clampNumber(settings.pattern.spacing, 0, 48, 12)}
              min={0}
              max={48}
              onChange={(event) => updatePattern(key, { spacing: Number(event.target.value) })}
              disabled={disabled}
              {...panelSliderProps}
            />
          </div>
          <div className="webbuilder__slider">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Rotasi Pattern
            </Text>
            <Slider
              value={clampNumber(settings.pattern.rotation, 0, 180, 0)}
              min={0}
              max={180}
              onChange={(event) => updatePattern(key, { rotation: Number(event.target.value) })}
              disabled={disabled}
              {...panelSliderProps}
            />
          </div>
          <div className="webbuilder__slider">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Transparansi Pattern
            </Text>
            <Slider
              value={clampNumber(settings.pattern.transparency, 0, 95, 70)}
              min={0}
              max={95}
              onChange={(event) => updatePattern(key, { transparency: Number(event.target.value) })}
              disabled={disabled}
              {...panelSliderProps}
            />
          </div>
        </>
      ) : null}
      <Divider thickness={1} />
      <div className="webbuilder__slider">
        <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
          Tampilkan Divider
        </Text>
        <Toggle
          checked={Boolean(settings.divider.show)}
          onChange={(next) => updateDivider(key, { show: next })}
          onColor={accentColor}
          offColor={base.border}
          thumbColor="#ffffff"
          disabled={disabled}
        />
      </div>
      {settings.divider.show ? (
        <>
          <ColorField
            label="Warna Divider"
            value={settings.divider.color}
            onPick={(next) => updateDivider(key, { color: next })}
            base={base}
            disabled={disabled}
            textProps={textProps}
            buttonProps={buttonProps}
          />
          <div className="webbuilder__slider">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Ketebalan Divider
            </Text>
            <Slider
              value={clampNumber(settings.divider.thickness, 1, 8, 2)}
              min={1}
              max={8}
              onChange={(event) => updateDivider(key, { thickness: Number(event.target.value) })}
              disabled={disabled}
              {...panelSliderProps}
            />
          </div>
          <div className="webbuilder__slider">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Pola Divider
            </Text>
            <Radio
              options={[
                { value: "straight", label: "Lurus" },
                { value: "organic", label: "Gelombang" },
                { value: "geometric", label: "Zigzag" },
                { value: "circuit", label: "Circuit" },
              ]}
              value={settings.divider.pattern}
              onChange={(next) => updateDivider(key, { pattern: next })}
              accentColor={accentColor}
              textColor={base.text}
              disabled={disabled}
            />
          </div>
        </>
      ) : null}
      <Divider thickness={1} />
      {isHeader ? (
        <>
          <div className="webbuilder__slider">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Jumlah Baris
            </Text>
            <Slider
              value={clampNumber(settings.rows, 2, 6, 4)}
              min={2}
              max={6}
              onChange={(event) => updateSettings(key, { rows: Number(event.target.value) })}
              disabled={disabled}
              {...panelSliderProps}
            />
          </div>
          <div className="webbuilder__slider">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Sticky
            </Text>
            <Toggle
              checked={Boolean(settings.sticky)}
              onChange={(next) => updateSettings(key, { sticky: next })}
              onColor={accentColor}
              offColor={base.border}
              thumbColor="#ffffff"
              disabled={disabled}
            />
          </div>
        </>
      ) : null}
      <div className="webbuilder__slider">
        <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
          Perataan Vertikal
        </Text>
        <Radio
          options={[
            { value: "top", label: "Atas" },
            { value: "center", label: "Tengah" },
            { value: "bottom", label: "Bawah" },
          ]}
          value={settings.align}
          onChange={(next) => updateSettings(key, { align: next })}
          accentColor={accentColor}
          textColor={base.text}
          disabled={disabled}
        />
      </div>
      <div className="webbuilder__slider">
        <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
          Jarak Antar Komponen
        </Text>
        <Slider
          value={clampNumber(settings.gap, 0, 32, 8)}
          min={0}
          max={32}
          onChange={(event) => updateSettings(key, { gap: Number(event.target.value) })}
          disabled={disabled}
          {...panelSliderProps}
        />
      </div>
    </div>
  );
};

export default RegionSettings;
