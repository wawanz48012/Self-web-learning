import React, { forwardRef, useEffect, useState } from "react";
import Badge from "../../atom/badge/Badge.jsx";
import Button from "../../atom/button/Button.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import Input from "../../atom/input/Input.jsx";
import PhotoPlace from "../../atom/photoplace/PhotoPlace.jsx";
import Radio from "../../atom/radio/Radio.jsx";
import Slider from "../../atom/slider/Slider.jsx";
import Text from "../../atom/text/Text.jsx";
import Toggle from "../../atom/toggle/Toggle.jsx";
import Modal from "../modal/Modal.jsx";
import TabNavigation from "../tabnavigation/TabNavigation.jsx";
import { COMPONENT_REGISTRY, defaultPropsFor } from "../../registry/componentRegistry.js";
import { FEATURE_REGISTRY, functionsForComponent } from "../../registry/featureRegistry.js";
import "./WebBuilder.css";

const MODE_TABS = [
  { label: "Edit", value: "edit" },
  { label: "Preview", value: "preview" },
];

const PANEL_TABS = [
  { label: "Komponen", value: "components" },
  { label: "Props", value: "props" },
  { label: "Fungsi", value: "functions" },
];

const DEVICE_TABS = [
  { label: "Desktop", value: "desktop" },
  { label: "HP", value: "mobile" },
];

const COLUMN_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWX";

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




const clampNumber = (value, min, max, fallback) => {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, numeric));
};

const computeRows = (items) => {
  const rowById = {};
  const occupiedByRow = {};
  let currentRow = 1;
  let occupied = [];
  items.forEach((item) => {
    const start = clampNumber(item.colStart, 1, 24, 1);
    const width = clampNumber(item.colWidth, 1, 25 - start, 4);
    const end = start + width - 1;
    const overlaps = occupied.some(([from, to]) => start <= to && end >= from);
    if (overlaps) {
      currentRow += 1;
      occupied = [];
    }
    rowById[item.id] = currentRow;
    occupied.push([start, end]);
    occupiedByRow[currentRow] = occupied;
  });
  return { rowById, occupiedByRow, lastRow: items.length > 0 ? currentRow : 0 };
};

const WebBuilder = forwardRef(
  (
    {
      pages = [],
      activePageId = "",
      onPageChange,
      onAddPage,
      onRequestDeletePage,
      pendingDeletePageId = "",
      onConfirmDeletePage,
      onCancelDeletePage,
      items = [],
      onItemsChange,
      selectedItemId = "",
      onSelectItem,
      armedComponent = "",
      onArmComponent,
      activePanelTab = "components",
      onPanelTabChange,
      openGroups,
      onToggleGroup,
      onSave,
      hasUnsavedChanges = false,
      isSaving = false,
      mode = "edit",
      onModeChange,
      device = "desktop",
      onDeviceChange,
      registry = COMPONENT_REGISTRY,
      functions = FEATURE_REGISTRY,
      web = "nananovel",
      renderPlaced,
      disabled = false,
      bgColor = "",
      panelColor = "",
      accentColor = "#f97316",
      baseTheme = null,
      dangerColor = "#dc2626",
      gap = 16,
      buttonProps = {},
      tabProps = {},
      sliderProps = {},
      inputProps = {},
      textProps = {},
      modalProps = {},
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const [localOpenGroups, setLocalOpenGroups] = useState({ atoms: true, molecules: false, organisms: false });
    const [openPalette, setOpenPalette] = useState("");
    const effectiveOpenGroups = openGroups || localOpenGroups;
    const handleToggleGroup = (groupKey) => {
      if (onToggleGroup) {
        onToggleGroup(groupKey);
      } else {
        setLocalOpenGroups((previous) => ({ ...previous, [groupKey]: !previous[groupKey] }));
      }
    };
    const clampedGap = Math.min(48, Math.max(0, Number(gap) || 0));
    const base = {
      bg: "#121216",
      surface: "#26262f",
      panel: "#1b1b21",
      canvas: "#16161c",
      text: "#f9fafb",
      muted: "#9ca3af",
      border: "#374151",
      ...(baseTheme || {}),
    };
    const panelSliderProps = { trackColor: base.border, fillColor: accentColor, thumbColor: "#ffffff", ...sliderProps };
    const isPreview = mode === "preview";
    const activePage = pages.find((page) => page.id === activePageId) || null;
    const pendingPage = pages.find((page) => page.id === pendingDeletePageId) || null;
    const selectedItem = items.find((item) => item.id === selectedItemId) || null;
    const allEntries = [
      ...(registry.atoms || []),
      ...(registry.molecules || []),
      ...(registry.organisms || []),
    ];
    const entryFor = (value) => allEntries.find((entry) => entry.value === value) || null;
    const selectedEntry = selectedItem ? entryFor(selectedItem.component) : null;
    const { rowById, occupiedByRow, lastRow } = computeRows(items);

    const builderStyle = {
      "--webbuilder-gap": `${clampedGap}px`,
      "--webbuilder-accent-color": accentColor,
      "--webbuilder-bg-color": base.bg,
      "--webbuilder-surface-color": base.surface,
      "--webbuilder-panel-color": base.panel,
      "--webbuilder-canvas-color": base.canvas,
      "--webbuilder-text-color": base.text,
      "--webbuilder-muted-color": base.muted,
      "--webbuilder-border-color": base.border,
      ...(bgColor ? { "--webbuilder-bg-color": bgColor } : {}),
      ...(panelColor ? { "--webbuilder-panel-color": panelColor } : {}),
      ...style,
    };

    const combinedClasses = [
      "webbuilder",
      isPreview ? "webbuilder--preview" : "webbuilder--edit",
      isPreview && device === "mobile" ? "webbuilder--mobile" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const updateItem = (id, changes) => {
      if (onItemsChange) {
        onItemsChange(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
      }
    };

    const updateItemProps = (id, changes) => {
      const target = items.find((item) => item.id === id);
      if (target) {
        updateItem(id, { props: { ...(target.props || {}), ...changes } });
      }
    };

    const deleteItem = (id) => {
      if (onItemsChange) {
        onItemsChange(items.filter((item) => item.id !== id));
      }
      if (selectedItemId === id && onSelectItem) {
        onSelectItem("");
      }
    };

    useEffect(() => {
      const handleKey = (event) => {
        if (isPreview && event.key === "Escape") {
          if (onModeChange) {
            onModeChange("edit");
          }
          return;
        }
        if (isPreview || disabled || !selectedItemId || event.key !== "Delete") {
          return;
        }
        const target = event.target;
        const tag = target && target.tagName ? target.tagName : "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (target && target.isContentEditable)) {
          return;
        }
        deleteItem(selectedItemId);
      };
      window.addEventListener("keydown", handleKey);
      return () => window.removeEventListener("keydown", handleKey);
    });

    const handleCellClick = (row, col) => {
      if (isPreview || disabled || !armedComponent || !onItemsChange) {
        return;
      }
      const entry = entryFor(armedComponent);
      if (!entry) {
        return;
      }
      const width = clampNumber(entry.defaultCols, 1, 24, 4);
      if (col + width - 1 > 24) {
        return;
      }
      const newItem = {
        id: `${armedComponent}-${Date.now()}`,
        component: armedComponent,
        colStart: col,
        colWidth: width,
        props: defaultPropsFor(entry),
        functionValue: "",
      };
      const insertAt = items.findIndex((item) => (rowById[item.id] || 1) > row);
      const next = [...items];
      if (insertAt === -1) {
        next.push(newItem);
      } else {
        next.splice(insertAt, 0, newItem);
      }
      onItemsChange(next);
      if (onSelectItem) {
        onSelectItem(newItem.id);
      }
      if (onArmComponent) {
        onArmComponent("");
      }
      if (onPanelTabChange) {
        onPanelTabChange("props");
      }
    };

    const chessLabel = (item) => {
      const row = rowById[item.id] || 1;
      const col = clampNumber(item.colStart, 1, 24, 1);
      return `${row}${COLUMN_LETTERS[col - 1]}`;
    };

    const renderDefaultPlaced = (item) => {
      const entry = entryFor(item.component);
      return (
        <div className="webbuilder__placed-default">
          <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
            {entry ? entry.label : item.component}
          </Text>
        </div>
      );
    };

    const renderFrame = () => {
      if (isPreview) {
        return null;
      }
      const frame = [];
      for (let col = 1; col <= 24; col += 1) {
        frame.push(
          <span
            key={`letter-${col}`}
            className="webbuilder__frame-letter"
            style={{ gridColumn: `${col + 1} / span 1`, gridRow: 1 }}
          >
            {COLUMN_LETTERS[col - 1]}
          </span>
        );
      }
      for (let row = 1; row <= lastRow + 1; row += 1) {
        frame.push(
          <span
            key={`number-${row}`}
            className="webbuilder__frame-number"
            style={{ gridColumn: "1 / span 1", gridRow: row + 1 }}
          >
            {row}
          </span>
        );
      }
      return frame;
    };

    const renderCells = () => {
      if (isPreview) {
        return null;
      }
      const cells = [];
      for (let row = 1; row <= lastRow + 1; row += 1) {
        const occupied = occupiedByRow[row] || [];
        for (let col = 1; col <= 24; col += 1) {
          const taken = occupied.some(([from, to]) => col >= from && col <= to);
          if (!taken) {
            cells.push(
              <button
                key={`cell-${row}-${col}`}
                type="button"
                className={armedComponent ? "webbuilder__cell webbuilder__cell--armed" : "webbuilder__cell"}
                style={{ gridColumn: `${col + 1} / span 1`, gridRow: row + 1 }}
                disabled={disabled || !armedComponent}
                onClick={() => handleCellClick(row, col)}
                aria-label={`Petak ${row}${COLUMN_LETTERS[col - 1]}`}
              >
                +
              </button>
            );
          }
        }
      }
      return cells;
    };

    const renderPreviewMini = (entry) => {
      const noop = () => {};
      switch (entry.value) {
        case "button":
          return (
            <Button size="sm" bgColor="#f97316" textColor="#ffffff" onClick={noop} tabIndex={-1}>
              Tombol
            </Button>
          );
        case "text":
          return (
            <Text as="span" size="lg" bold textColor={base.text}>
              Aa
            </Text>
          );
        case "input":
          return <Input size="sm" placeholder="Ketik di sini..." value="" bgColor={base.panel} textColor={base.text} placeholderColor={base.muted} borderColor={base.border} onChange={noop} tabIndex={-1} />;
        case "badge":
          return <Badge text="Genre" bgColor={accentColor} textColor="#ffffff" />;
        case "slider":
          return <Slider value={40} min={0} max={100} fillColor="#f97316" thumbColor="#f97316" trackColor={base.border} onChange={noop} tabIndex={-1} />;
        case "toggle":
          return <Toggle checked onColor="#f97316" onChange={noop} tabIndex={-1} />;
        case "divider":
          return <Divider />;
        case "photoplace":
          return <PhotoPlace shape="circle" diameter={36} alt="" />;
        case "radio":
          return <Radio options={[{ value: "a", label: "Pilihan" }]} value="a" accentColor="#f97316" textColor={base.text} onChange={noop} />;
        case "searchbar":
          return (
            <span className="webbuilder__mini-row">
              <span className="webbuilder__mini-input" />
              <span className="webbuilder__mini-button" />
            </span>
          );
        case "formfield":
          return (
            <span className="webbuilder__mini-stack">
              <span className="webbuilder__mini-line webbuilder__mini-line--short" />
              <span className="webbuilder__mini-input" />
            </span>
          );
        case "novelpreview":
          return (
            <span className="webbuilder__mini-row">
              <span className="webbuilder__mini-photo" />
              <span className="webbuilder__mini-stack">
                <span className="webbuilder__mini-line" />
                <span className="webbuilder__mini-line webbuilder__mini-line--short" />
              </span>
            </span>
          );
        case "productbar":
          return (
            <span className="webbuilder__mini-row">
              <span className="webbuilder__mini-photo" />
              <span className="webbuilder__mini-stack">
                <span className="webbuilder__mini-line" />
                <span className="webbuilder__mini-line webbuilder__mini-line--short" />
              </span>
              <span className="webbuilder__mini-button" />
            </span>
          );
        case "header":
          return (
            <span className="webbuilder__mini-row webbuilder__mini-bar">
              <span className="webbuilder__mini-dot" />
              <span className="webbuilder__mini-line webbuilder__mini-line--short" />
              <span className="webbuilder__mini-button" />
            </span>
          );
        case "footer":
          return (
            <span className="webbuilder__mini-stack webbuilder__mini-bar">
              <span className="webbuilder__mini-line" />
              <span className="webbuilder__mini-line webbuilder__mini-line--short" />
            </span>
          );
        case "novelgrid":
          return (
            <span className="webbuilder__mini-grid">
              <span className="webbuilder__mini-photo" />
              <span className="webbuilder__mini-photo" />
              <span className="webbuilder__mini-photo" />
              <span className="webbuilder__mini-photo" />
              <span className="webbuilder__mini-photo" />
              <span className="webbuilder__mini-photo" />
            </span>
          );
        case "productlist":
          return (
            <span className="webbuilder__mini-stack">
              <span className="webbuilder__mini-line" />
              <span className="webbuilder__mini-line" />
              <span className="webbuilder__mini-line webbuilder__mini-line--short" />
            </span>
          );
        case "commentsection":
          return (
            <span className="webbuilder__mini-stack">
              <span className="webbuilder__mini-line" />
              <span className="webbuilder__mini-input" />
              <span className="webbuilder__mini-button" />
            </span>
          );
        default:
          return (
            <Text as="span" size="sm" bold textColor={base.text}>
              {entry.label}
            </Text>
          );
      }
    };

    const renderRegistryGroup = (title, entries, groupKey) => {
      const isOpen = Boolean(effectiveOpenGroups[groupKey]);
      return (
        <div className="webbuilder__group">
          <button
            type="button"
            className="webbuilder__group-head"
            aria-expanded={isOpen}
            onClick={() => handleToggleGroup(groupKey)}
            disabled={disabled}
          >
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              {title}
            </Text>
            <span className={isOpen ? "webbuilder__group-chevron webbuilder__group-chevron--open" : "webbuilder__group-chevron"}>
              {isOpen ? "v" : ">"}
            </span>
          </button>
          {isOpen ? (
            <div className="webbuilder__cards">
              {(entries || []).map((entry) => (
                <button
                  key={entry.value}
                  type="button"
                  className={armedComponent === entry.value ? "webbuilder__card webbuilder__card--armed" : "webbuilder__card"}
                  onClick={() => onArmComponent && onArmComponent(armedComponent === entry.value ? "" : entry.value)}
                  disabled={disabled}
                >
                  <span className="webbuilder__card-preview">{renderPreviewMini(entry)}</span>
                  <Text as="span" size="sm" textColor={base.text}>
                    {entry.label}
                  </Text>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      );
    };

    const renderPropsTab = () => {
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
              value={clampNumber(selectedItem.colStart, 1, 24, 1)}
              min={1}
              max={25 - width}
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
              max={Math.min(maxCols, 25 - clampNumber(selectedItem.colStart, 1, 24, 1))}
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

    const renderFunctionsTab = () => {
      if (!selectedItem) {
        return (
          <Text as="span" size="sm" textColor={base.text} {...textProps}>
            Pilih komponen di canvas untuk menempelkan fungsi.
          </Text>
        );
      }
      const attached = functions.find((fn) => fn.value === selectedItem.functionValue) || null;
      const availableFunctions = functionsForComponent(functions, selectedItem.component, web);
      return (
        <div className="webbuilder__group">
          <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
            {selectedEntry ? selectedEntry.label : selectedItem.component} • {chessLabel(selectedItem)}
          </Text>
          {attached ? (
            <div className="webbuilder__function-row">
              <Text as="span" size="sm" textColor={base.text} {...textProps}>
                Fungsi: {attached.label}
              </Text>
              <Button
                size="sm"
                bgColor={base.surface}
                textColor={base.text}
                onClick={() => updateItem(selectedItem.id, { functionValue: "" })}
                disabled={disabled}
                {...buttonProps}
              >
                Lepas
              </Button>
            </div>
          ) : (
            <Text as="span" size="sm" textColor={base.text} {...textProps}>
              Belum ada fungsi yang melekat.
            </Text>
          )}
          <Divider thickness={1} />
          {availableFunctions.length === 0 ? (
            <Text as="span" size="sm" textColor={base.muted} {...textProps}>
              Tidak ada fungsi yang cocok untuk komponen ini di web ini.
            </Text>
          ) : null}
          {availableFunctions.map((fn) => (
            <Button
              key={fn.value}
              fullWidth
              size="sm"
              bgColor={selectedItem.functionValue === fn.value ? accentColor : base.surface}
              textColor={selectedItem.functionValue === fn.value ? "#ffffff" : base.text}
              onClick={() => updateItem(selectedItem.id, { functionValue: fn.value })}
              disabled={disabled}
              {...buttonProps}
            >
              {fn.requiresLogin ? `${fn.label} • butuh login` : fn.label}
            </Button>
          ))}
        </div>
      );
    };

    return (
      <div ref={ref} className={combinedClasses} style={builderStyle} {...props}>
        <div className="webbuilder__canvas-head">
          <Text as="span" size="lg" bold textColor={base.text} {...textProps}>
            {activePage ? activePage.label : "Web Builder"}
          </Text>
          <div className="webbuilder__canvas-tools">
            {!isPreview ? (
              <span className="webbuilder__save">
                <Text as="span" size="sm" textColor={hasUnsavedChanges ? accentColor : base.muted} {...textProps}>
                  {isSaving ? "Menyimpan..." : hasUnsavedChanges ? "Belum disimpan" : "Tersimpan"}
                </Text>
                <Button
                  size="sm"
                  bgColor={accentColor}
                  textColor="#ffffff"
                  onClick={onSave}
                  disabled={disabled || isSaving || !hasUnsavedChanges}
                  {...buttonProps}
                >
                  Simpan Perubahan
                </Button>
              </span>
            ) : null}
            {isPreview ? (
              <TabNavigation
                tabs={DEVICE_TABS}
                activeValue={device}
                onChange={onDeviceChange}
                size="sm"
                buttonProps={{ bgColor: base.surface, textColor: base.text }}
                activeButtonProps={{ bgColor: accentColor, textColor: "#ffffff" }}
                {...tabProps}
              />
            ) : null}
            <TabNavigation
              tabs={MODE_TABS}
              activeValue={mode}
              onChange={onModeChange}
              size="sm"
              buttonProps={{ bgColor: base.surface, textColor: base.text }}
              activeButtonProps={{ bgColor: accentColor, textColor: "#ffffff" }}
              {...tabProps}
            />
          </div>
        </div>
        <div className="webbuilder__body">
          <aside className="webbuilder__pages">
            <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
              Halaman
            </Text>
            <Button fullWidth className="webbuilder__add-page" bgTransparency={100} textColor={base.text} onClick={onAddPage} disabled={disabled} {...buttonProps}>
              + Buat Page Baru
            </Button>
            {pages.map((page) => (
              <div
                key={page.id}
                className={page.id === activePageId ? "webbuilder__page-row webbuilder__page-row--active" : "webbuilder__page-row"}
              >
                <Button
                  fullWidth
                  size="sm"
                  bgColor={base.surface}
                  textColor={base.text}
                  onClick={() => onPageChange && onPageChange(page.id)}
                  disabled={disabled}
                  {...buttonProps}
                >
                  <span className="webbuilder__page-label">
                    <span>{page.label}</span>
                    <span className="webbuilder__page-sub">{page.id === activePageId ? "terpilih" : "template page"}</span>
                  </span>
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  bgColor={dangerColor}
                  onClick={() => onRequestDeletePage && onRequestDeletePage(page.id)}
                  disabled={disabled}
                  {...buttonProps}
                >
                  Hapus
                </Button>
              </div>
            ))}
          </aside>
          <section className="webbuilder__canvas">
            <div className={isPreview ? "webbuilder__grid" : "webbuilder__grid webbuilder__grid--frame"}>
              {renderFrame()}
              {items.map((item) => {
                const start = clampNumber(item.colStart, 1, 24, 1);
                const width = clampNumber(item.colWidth, 1, 25 - start, 4);
                const isSelected = item.id === selectedItemId;
                return (
                  <div
                    key={item.id}
                    className={isSelected && !isPreview ? "webbuilder__item webbuilder__item--selected" : "webbuilder__item"}
                    style={{
                      gridColumn: isPreview ? `${start} / span ${width}` : `${start + 1} / span ${width}`,
                      ...(isPreview ? {} : { gridRow: (rowById[item.id] || 1) + 1 }),
                    }}
                    onClick={() => !isPreview && onSelectItem && onSelectItem(item.id)}
                  >
                    {renderPlaced ? renderPlaced(item) : renderDefaultPlaced(item)}
                    {!isPreview && isSelected ? (
                      <span className="webbuilder__item-tools">
                        <Button
                          size="sm"
                          shape="circle"
                          variant="danger"
                          bgColor={dangerColor}
                          onClick={(event) => {
                            event.stopPropagation();
                            deleteItem(item.id);
                          }}
                          disabled={disabled}
                          aria-label="Hapus komponen"
                          {...buttonProps}
                        >
                          ×
                        </Button>
                      </span>
                    ) : null}
                  </div>
                );
              })}
              {renderCells()}
            </div>
          </section>
          <aside className="webbuilder__panel">
            <TabNavigation
              tabs={PANEL_TABS}
              activeValue={activePanelTab}
              onChange={onPanelTabChange}
              size="sm"
              buttonProps={{ bgColor: base.surface, textColor: base.text }}
              activeButtonProps={{ bgColor: accentColor, textColor: "#ffffff" }}
              {...tabProps}
            />
            {activePanelTab === "components" ? (
              <div className="webbuilder__group">
                {renderRegistryGroup("Atom", registry.atoms, "atoms")}
                {renderRegistryGroup("Molekul", registry.molecules, "molecules")}
                {renderRegistryGroup("Organisme", registry.organisms, "organisms")}
                <Text as="span" size="sm" textColor={base.text} {...textProps}>
                  {armedComponent
                    ? "Komponen terpilih. Klik petak (+) di canvas untuk menempel."
                    : "Pilih komponen, lalu klik petak (+) di canvas."}
                </Text>
              </div>
            ) : null}
            {activePanelTab === "props" ? renderPropsTab() : null}
            {activePanelTab === "functions" ? renderFunctionsTab() : null}
          </aside>
        </div>
        <Modal
          isOpen={Boolean(pendingPage)}
          onClose={onCancelDeletePage}
          title="Hapus Page"
          titleProps={{ textColor: base.text }}
          {...modalProps}
        >
          <Text as="span" size="sm" textColor={base.text} {...textProps}>
            Hapus page {pendingPage ? pendingPage.label : ""}? Semua susunan komponen di dalamnya hilang.
          </Text>
          <div className="webbuilder__modal-actions">
            <Button bgColor={base.surface} textColor={base.text} onClick={onCancelDeletePage} disabled={disabled} {...buttonProps}>
              Batal
            </Button>
            <Button variant="danger" bgColor={dangerColor} onClick={onConfirmDeletePage} disabled={disabled} {...buttonProps}>
              Hapus Page
            </Button>
          </div>
        </Modal>
      </div>
    );
  }
);

WebBuilder.displayName = "WebBuilder";

export default WebBuilder;
