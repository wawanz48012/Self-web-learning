import React from "react";
import TabNavigation from "../../tabnavigation/TabNavigation.jsx";
import ComponentLibrary from "./ComponentLibrary.jsx";
import PropsEditor from "./PropsEditor.jsx";
import FunctionEditor from "./FunctionEditor.jsx";
import RegionSettings from "./RegionSettings.jsx";

const PANEL_TABS = [
  { label: "Komponen", value: "components" },
  { label: "Props", value: "props" },
  { label: "Fungsi", value: "functions" },
  { label: "Wilayah", value: "regions" },
];

const BuilderPanel = ({
  activePanelTab,
  onPanelTabChange,
  tabProps,
  base,
  accentColor,
  libraryProps,
  propsEditorProps,
  functionEditorProps,
  regionSettingsProps,
}) => {
  return (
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
      {activePanelTab === "components" ? <ComponentLibrary {...libraryProps} /> : null}
      {activePanelTab === "props" ? <PropsEditor {...propsEditorProps} /> : null}
      {activePanelTab === "functions" ? <FunctionEditor {...functionEditorProps} /> : null}
      {activePanelTab === "regions" ? <RegionSettings {...regionSettingsProps} /> : null}
    </aside>
  );
};

export default BuilderPanel;
