import React from "react";
import Badge from "../../../atom/badge/Badge.jsx";
import Button from "../../../atom/button/Button.jsx";
import Divider from "../../../atom/divider/Divider.jsx";
import Input from "../../../atom/input/Input.jsx";
import PhotoPlace from "../../../atom/photoplace/PhotoPlace.jsx";
import Radio from "../../../atom/radio/Radio.jsx";
import Slider from "../../../atom/slider/Slider.jsx";
import Text from "../../../atom/text/Text.jsx";
import Toggle from "../../../atom/toggle/Toggle.jsx";

const ComponentLibrary = ({
  registry,
  effectiveOpenGroups,
  onToggleGroup,
  armedComponent,
  onArmComponent,
  disabled,
  base,
  accentColor,
  textProps,
  hideBox = false,
}) => {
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
      case "box":
        return (
          <span className="webbuilder__mini-box">
            <span className="webbuilder__mini-button" />
            <span className="webbuilder__mini-line" />
          </span>
        );
      case "dropdownzone":
        return (
          <span className="webbuilder__mini-box">
            <span className="webbuilder__mini-line webbuilder__mini-line--short" />
            <span className="webbuilder__mini-menu">≡</span>
          </span>
        );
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
    const visibleEntries = (entries || []).filter((entry) => !(hideBox && (entry.value === "box" || entry.value === "dropdownzone")));
    const isOpen = Boolean(effectiveOpenGroups[groupKey]);
    return (
      <div className="webbuilder__group">
        <button
          type="button"
          className="webbuilder__group-head"
          aria-expanded={isOpen}
          onClick={() => onToggleGroup(groupKey)}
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
            {visibleEntries.map((entry) => (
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

  return (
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
  );
};

export default ComponentLibrary;
