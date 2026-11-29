import React, { useState } from "react";
import Button from "../../../atom/button/Button.jsx";
import Divider from "../../../atom/divider/Divider.jsx";
import Radio from "../../../atom/radio/Radio.jsx";
import Slider from "../../../atom/slider/Slider.jsx";
import Text from "../../../atom/text/Text.jsx";
import Toggle from "../../../atom/toggle/Toggle.jsx";
import { clampNumber } from "../hooks/useBuilderLayout.js";

const COLOR_FAMILIES = [
  { label: "Default", color: "", shades: [] },
  { label: "Oranye", color: "#f97316", shades: ["#fed7aa", "#fb923c", "#f97316", "#ea580c", "#9a3412"] },
  { label: "Merah", color: "#dc2626", shades: ["#fca5a5", "#ef4444", "#dc2626", "#991b1b", "#7f1d1d"] },
  { label: "Kuning", color: "#facc15", shades: ["#fef08a", "#fde047", "#facc15", "#eab308", "#a16207"] },
  { label: "Hijau", color: "#16a34a", shades: ["#86efac", "#22c55e", "#16a34a", "#15803d", "#14532d"] },
  { label: "Biru", color: "#2563eb", shades: ["#93c5fd", "#38bdf8", "#2563eb", "#14b8a6", "#1e3a8a"] },
  { label: "Ungu", color: "#8b5cf6", shades: ["#ddd6fe", "#a78bfa", "#8b5cf6", "#7c3aed", "#4c1d95"] },
  { label: "Pink", color: "#ff1493", shades: ["#fbcfe8", "#f472b6", "#ff1493", "#db2777", "#9d174d"] },
  { label: "Neon", color: "#ff2ea6", shades: ["#ffb25e", "#22d3ee", "#ff2ea6", "#a3e635", "#faff00", "#c084fc"] },
  { label: "Netral", color: "#4b5563", shades: ["#ffffff", "#d1d5db", "#9ca3af", "#4b5563", "#26262f", "#111111"] },
];

const PropsEditor = ({
  selectedItem,
  selectedEntry,
  items = [],
  rowById = {},
  chessLabel,
  updateItem,
  updateItemProps,
  deleteItem,
  panelSliderProps,
  base,
  accentColor,
  dangerColor,
  disabled,
  textProps,
  buttonProps,
}) => {
  const [openPalette, setOpenPalette] = useState("");

  if (!selectedItem) {
    return (
      <Text as="span" size="sm" textColor={base.text} {...textProps}>
        Pilih komponen di canvas untuk mengatur props-nya.
      </Text>
    );
  }
  const itemProps = selectedItem.props || {};
  const width = clampNumber(selectedItem.colWidth, 1, 24, 4);
  const minCols = selectedEntry ? selectedEntry.minCols : 1;
  const maxCols = selectedEntry ? selectedEntry.maxCols : 24;
  const start = clampNumber(selectedItem.colStart, 1, 24, 1);
  const end = start + width - 1;
  const selectedRow = rowById[selectedItem.id] || 1;
  const neighbors = items
    .filter((item) => item.id !== selectedItem.id && (rowById[item.id] || 1) === selectedRow)
    .map((item) => {
      const neighborStart = clampNumber(item.colStart, 1, 24, 1);
      const neighborWidth = clampNumber(item.colWidth, 1, 25 - neighborStart, 4);
      return [neighborStart, neighborStart + neighborWidth - 1];
    });
  const hasOverlap = neighbors.some(([from, to]) => start <= to && end >= from);
  let minStart = 1;
  let maxStart = 25 - width;
  let maxWidth = Math.min(maxCols, 25 - start);
  if (!hasOverlap) {
    neighbors.forEach(([from, to]) => {
      if (to < start) {
        minStart = Math.max(minStart, to + 1);
      }
      if (from > end) {
        maxStart = Math.min(maxStart, from - width);
        maxWidth = Math.min(maxWidth, from - start);
      }
    });
  }
  if (minStart > maxStart) {
    minStart = 1;
    maxStart = 25 - width;
  }
  if (maxWidth < minCols) {
    maxWidth = minCols;
  }
  return (
    <div className="webbuilder__group">
      <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
        {selectedEntry ? selectedEntry.label : selectedItem.component} • {chessLabel(selectedItem)}
      </Text>
      <div className="webbuilder__slider">
        <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
          Kolom Mulai
        </Text>
        <Slider
          value={start}
          min={minStart}
          max={maxStart}
          onChange={(event) => updateItem(selectedItem.id, { colStart: Number(event.target.value) })}
          disabled={disabled}
          {...panelSliderProps}
        />
      </div>
      <div className="webbuilder__slider">
        <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
          Lebar Kolom
        </Text>
        <Slider
          value={width}
          min={minCols}
          max={maxWidth}
          onChange={(event) => updateItem(selectedItem.id, { colWidth: Number(event.target.value) })}
          disabled={disabled}
          {...panelSliderProps}
        />
      </div>
      {(selectedEntry && selectedEntry.props ? selectedEntry.props : []).map((prop) => {
        const rawValue = itemProps[prop.key] !== undefined ? itemProps[prop.key] : prop.default;
        if (prop.type === "slider") {
          return (
            <div className="webbuilder__slider" key={prop.key}>
              <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
                {prop.label}
              </Text>
              <Slider
                value={clampNumber(rawValue, prop.min, prop.max, prop.default)}
                min={prop.min}
                max={prop.max}
                step={prop.step || 1}
                onChange={(event) => updateItemProps(selectedItem.id, { [prop.key]: Number(event.target.value) })}
                disabled={disabled}
                {...panelSliderProps}
              />
            </div>
          );
        }
        if (prop.type === "color") {
          return (
            <div className="webbuilder__slider" key={prop.key}>
              <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
                {prop.label}
              </Text>
              <div className="webbuilder__palette">
                {COLOR_FAMILIES.map((family) => {
                  const paletteKey = `${prop.key}|${family.label}`;
                  const familySelected =
                    family.color === ""
                      ? !rawValue
                      : family.shades.includes(rawValue) || rawValue === family.color;
                  return (
                    <Button
                      key={family.label}
                      size="sm"
                      shape="circle"
                      bgColor={family.color || base.border}
                      bgTransparency={family.color ? 0 : 100}
                      textColor={base.text}
                      className={
                        familySelected
                          ? "webbuilder__swatch webbuilder__swatch--selected"
                          : "webbuilder__swatch"
                      }
                      onClick={() => {
                        if (family.shades.length === 0) {
                          updateItemProps(selectedItem.id, { [prop.key]: "" });
                          setOpenPalette("");
                        } else {
                          setOpenPalette(openPalette === paletteKey ? "" : paletteKey);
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
              {COLOR_FAMILIES.filter(
                (family) => openPalette === `${prop.key}|${family.label}` && family.shades.length > 0
              ).map((family) => (
                <div className="webbuilder__palette-shades" key={family.label}>
                  {family.shades.map((shade) => (
                    <Button
                      key={shade}
                      size="sm"
                      shape="circle"
                      bgColor={shade}
                      textColor={base.text}
                      className={
                        rawValue === shade
                          ? "webbuilder__swatch webbuilder__swatch--selected"
                          : "webbuilder__swatch"
                      }
                      onClick={() => updateItemProps(selectedItem.id, { [prop.key]: shade })}
                      disabled={disabled}
                      {...buttonProps}
                    >
                      {""}
                    </Button>
                  ))}
                </div>
              ))}
              <Text as="span" size="sm" textColor={base.muted} {...textProps}>
                {rawValue ? rawValue : "Default"}
              </Text>
            </div>
          );
        }
        if (prop.type === "toggle") {
          return (
            <div className="webbuilder__slider" key={prop.key}>
              <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
                {prop.label}
              </Text>
              <Toggle
                checked={Boolean(rawValue)}
                onChange={(next) => updateItemProps(selectedItem.id, { [prop.key]: next })}
                onColor={accentColor}
                offColor={base.border}
                thumbColor="#ffffff"
                disabled={disabled}
              />
            </div>
          );
        }
        if (prop.type === "choice") {
          return (
            <div className="webbuilder__slider" key={prop.key}>
              <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
                {prop.label}
              </Text>
              <Radio
                options={prop.options}
                value={rawValue}
                onChange={(next) => updateItemProps(selectedItem.id, { [prop.key]: next })}
                accentColor={accentColor}
                textColor={base.text}
                disabled={disabled}
              />
            </div>
          );
        }
        return null;
      })}
      {!selectedEntry || !selectedEntry.props || selectedEntry.props.length === 0 ? (
        <Text as="span" size="sm" textColor={base.text} {...textProps}>
          Belum ada pengaturan desain untuk komponen ini.
        </Text>
      ) : null}
      <Divider thickness={1} />
      <Button
        fullWidth
        variant="danger"
        bgColor={dangerColor}
        onClick={() => deleteItem(selectedItem.id)}
        disabled={disabled}
        {...buttonProps}
      >
        Hapus Komponen
      </Button>
    </div>
  );
};

export { COLOR_FAMILIES };
export default PropsEditor;
