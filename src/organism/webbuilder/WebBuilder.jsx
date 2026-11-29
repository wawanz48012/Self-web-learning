import React, { forwardRef, useState } from "react";
import Button from "../../atom/button/Button.jsx";
import Text from "../../atom/text/Text.jsx";
import Modal from "../modal/Modal.jsx";
import TabNavigation from "../tabnavigation/TabNavigation.jsx";
import { COMPONENT_REGISTRY } from "../../registry/componentRegistry.js";
import { FEATURE_REGISTRY } from "../../registry/featureRegistry.js";
import BuilderCanvas from "./components/BuilderCanvas.jsx";
import BuilderPanel from "./components/BuilderPanel.jsx";
import PageManager from "./components/PageManager.jsx";
import useBuilderItems from "./hooks/useBuilderItems.js";
import useBuilderLayout from "./hooks/useBuilderLayout.js";
import "./WebBuilder.css";

const MODE_TABS = [
  { label: "Edit", value: "edit" },
  { label: "Preview", value: "preview" },
];

const DEVICE_TABS = [
  { label: "Desktop", value: "desktop" },
  { label: "HP", value: "mobile" },
];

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
    const { rowById, occupiedByRow, lastRow, chessLabel } = useBuilderLayout(items);
    const { updateItem, updateItemProps, deleteItem, handleCellClick } = useBuilderItems({
      items,
      onItemsChange,
      selectedItemId,
      onSelectItem,
      armedComponent,
      onArmComponent,
      onPanelTabChange,
      entryFor,
      rowById,
      occupiedByRow,
      isPreview,
      disabled,
      onModeChange,
    });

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
          <PageManager
            pages={pages}
            activePageId={activePageId}
            onPageChange={onPageChange}
            onAddPage={onAddPage}
            onRequestDeletePage={onRequestDeletePage}
            disabled={disabled}
            base={base}
            dangerColor={dangerColor}
            textProps={textProps}
            buttonProps={buttonProps}
          />
          <BuilderCanvas
            isPreview={isPreview}
            items={items}
            rowById={rowById}
            occupiedByRow={occupiedByRow}
            lastRow={lastRow}
            armedComponent={armedComponent}
            disabled={disabled}
            selectedItemId={selectedItemId}
            onSelectItem={onSelectItem}
            onCellClick={handleCellClick}
            renderPlaced={renderPlaced}
            entryFor={entryFor}
            onDeleteItem={deleteItem}
            dangerColor={dangerColor}
            base={base}
            textProps={textProps}
            buttonProps={buttonProps}
          />
          <BuilderPanel
            activePanelTab={activePanelTab}
            onPanelTabChange={onPanelTabChange}
            tabProps={tabProps}
            base={base}
            accentColor={accentColor}
            libraryProps={{
              registry,
              effectiveOpenGroups,
              onToggleGroup: handleToggleGroup,
              armedComponent,
              onArmComponent,
              disabled,
              base,
              accentColor,
              textProps,
            }}
            propsEditorProps={{
              selectedItem,
              selectedEntry,
              items,
              rowById,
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
            }}
            functionEditorProps={{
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
            }}
          />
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
