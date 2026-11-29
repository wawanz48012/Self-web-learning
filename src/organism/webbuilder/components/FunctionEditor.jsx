import React from "react";
import Button from "../../../atom/button/Button.jsx";
import Divider from "../../../atom/divider/Divider.jsx";
import Text from "../../../atom/text/Text.jsx";
import { functionsForComponent } from "../../../registry/featureRegistry.js";

const FunctionEditor = ({
  selectedItem,
  selectedEntry,
  chessLabel,
  functions,
  web,
  updateItem,
  base,
  accentColor,
  disabled,
  textProps,
  buttonProps,
}) => {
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

export default FunctionEditor;
