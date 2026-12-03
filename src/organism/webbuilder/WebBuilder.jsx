import React, { forwardRef, useEffect, useState } from "react";
import Button from "../../atom/button/Button.jsx";
import Divider from "../../atom/divider/Divider.jsx";
import Text from "../../atom/text/Text.jsx";
import Modal from "../modal/Modal.jsx";
import TabNavigation from "../tabnavigation/TabNavigation.jsx";
import { COMPONENT_REGISTRY } from "../../registry/componentRegistry.js";
import { FEATURE_REGISTRY } from "../../registry/featureRegistry.js";
import BuilderCanvas from "./components/BuilderCanvas.jsx";
import BuilderPanel from "./components/BuilderPanel.jsx";
import PageManager from "./components/PageManager.jsx";
import PageRenderer from "./PageRenderer.jsx";
import { buildPageDocument, isContainerComponent } from "./pageDocument.js";
import useBuilderItems from "./hooks/useBuilderItems.js";
import useBuilderLayout, { clampNumber } from "./hooks/useBuilderLayout.js";
import useBuilderRegions, { regionBackgroundStyle } from "./hooks/useBuilderRegions.js";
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
      onSetPageMode,
      onUploadImage,
      items = [],
      onItemsChange,
      regions,
      onRegionsChange,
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
    const { regions: effectiveRegions, handleRegionsChange } = useBuilderRegions({ regions, onRegionsChange, web });
    const [activeRegion, setActiveRegion] = useState("body");
    const [activeBoxId, setActiveBoxId] = useState("");
    const [openDrawer, setOpenDrawer] = useState("");
    const handleDrawerPageChange = (id) => {
      setOpenDrawer("");
      if (onPageChange) {
        onPageChange(id);
      }
    };
    const handleDrawerArmComponent = (value) => {
      setOpenDrawer("");
      if (onArmComponent) {
        onArmComponent(value);
      }
    };
    useEffect(() => {
      setActiveRegion("body");
      setActiveBoxId("");
    }, [web]);
    useEffect(() => {
      setActiveBoxId("");
    }, [activePageId]);
    const headerRegion = effectiveRegions.header;
    const footerRegion = effectiveRegions.footer;
    const bodyLayout = useBuilderLayout(items);
    const headerLayout = useBuilderLayout(headerRegion.items);
    const footerLayout = useBuilderLayout(footerRegion.items);
    const activeItems =
      activeRegion === "header" ? headerRegion.items : activeRegion === "footer" ? footerRegion.items : items;
    const activeLayout =
      activeRegion === "header" ? headerLayout : activeRegion === "footer" ? footerLayout : bodyLayout;
    const handleActiveItemsChange = (next) => {
      if (activeRegion === "header" || activeRegion === "footer") {
        handleRegionsChange({ ...effectiveRegions, [activeRegion]: { ...effectiveRegions[activeRegion], items: next } });
      } else if (onItemsChange) {
        onItemsChange(next);
      }
    };
    const activeBox = activeBoxId
      ? activeItems.find((item) => item.id === activeBoxId && isContainerComponent(item.component)) || null
      : null;
    const activeList = activeBox ? activeBox.children || [] : activeItems;
    const listLayout = useBuilderLayout(activeList);
    const handleActiveListChange = (next) => {
      if (activeBox) {
        handleActiveItemsChange(
          activeItems.map((item) => (item.id === activeBox.id ? { ...item, children: next } : item))
        );
      } else {
        handleActiveItemsChange(next);
      }
    };
    const selectedItem =
      activeList.find((item) => item.id === selectedItemId) ||
      (activeBox && activeBox.id === selectedItemId ? activeBox : null);
    const selectedIsBox = Boolean(activeBox && selectedItem && selectedItem.id === activeBox.id);
    const selectedList = selectedIsBox ? activeItems : activeList;
    const selectedLayout = selectedIsBox ? activeLayout : listLayout;
    const pageDocument = buildPageDocument({ page: activePage, items, regions: effectiveRegions });
    const allEntries = [
      ...(registry.atoms || []),
      ...(registry.molecules || []),
      ...(registry.organisms || []),
    ];
    const entryFor = (value) => allEntries.find((entry) => entry.value === value) || null;
    const selectedEntry = selectedItem ? entryFor(selectedItem.component) : null;
    const { rowById, occupiedByRow, lastRow } = bodyLayout;
    const { updateItem, updateItemProps, deleteItem, handleCellClick } = useBuilderItems({
      items: activeList,
      onItemsChange: handleActiveListChange,
      selectedItemId,
      onSelectItem,
      armedComponent,
      onArmComponent,
      onPanelTabChange,
      entryFor,
      rowById: listLayout.rowById,
      occupiedByRow: listLayout.occupiedByRow,
      isPreview,
      disabled,
      onModeChange,
      maxRows: activeBox ? 0 : activeRegion === "header" ? headerRegion.settings.rows : 0,
      columnLimit: activeBox ? clampNumber(activeBox.colWidth, 1, 24, 12) : 24,
      insideBox: Boolean(activeBox),
    });
    const handleSelectInRegion = (regionKey) => (id) => {
      setActiveRegion(regionKey);
      setActiveBoxId("");
      if (onSelectItem) {
        onSelectItem(id);
      }
    };
    const handleEnterBox = (regionKey) => (boxId) => {
      setActiveRegion(regionKey);
      setActiveBoxId(boxId);
      if (onSelectItem) {
        onSelectItem(boxId);
      }
    };
    const handleSelectPlain = (id) => {
      if (onSelectItem) {
        onSelectItem(id);
      }
    };
    const handleExitBox = () => {
      setActiveBoxId("");
    };
    const handleDeleteItem = (id) => {
      if (activeBox && id === activeBox.id) {
        handleActiveItemsChange(activeItems.filter((item) => item.id !== id));
        setActiveBoxId("");
        if (onSelectItem) {
          onSelectItem("");
        }
        return;
      }
      deleteItem(id);
    };
    const renderRegionBlock = (regionKey) => {
      const region = effectiveRegions[regionKey];
      const layout = regionKey === "header" ? headerLayout : footerLayout;
      const regionLabel = regionKey === "header" ? "Header" : "Footer";
      const isActive = activeRegion === regionKey;
      if (!region.enabled) {
        if (isPreview) {
          return null;
        }
        return (
          <div
            className="webbuilder__region-off"
            onClick={() => {
              setActiveRegion(regionKey);
              setActiveBoxId("");
            }}
          >
            <Text as="span" size="sm" bold textColor={base.muted} {...textProps}>
              {regionLabel} nonaktif
            </Text>
            <Button
              size="sm"
              bgColor={base.surface}
              textColor={base.text}
              onClick={(event) => {
                event.stopPropagation();
                handleRegionsChange({ ...effectiveRegions, [regionKey]: { ...region, enabled: true } });
                setActiveRegion(regionKey);
              }}
              disabled={disabled}
              {...buttonProps}
            >
              Aktifkan {regionLabel}
            </Button>
          </div>
        );
      }
      const regionDivider = region.settings.divider.show ? (
        <Divider
          thickness={region.settings.divider.thickness}
          color={region.settings.divider.color}
          pattern={region.settings.divider.pattern}
        />
      ) : null;
      const regionClasses = [
        "webbuilder__region",
        `webbuilder__region--${regionKey}`,
        !isPreview && isActive ? "webbuilder__region--active" : "",
        isPreview && regionKey === "header" && region.settings.sticky ? "webbuilder__region--sticky" : "",
      ]
        .filter(Boolean)
        .join(" ");
      return (
        <section
          className={regionClasses}
          style={regionBackgroundStyle(region.settings, base)}
          onClick={() => {
            setActiveRegion(regionKey);
            setActiveBoxId("");
          }}
        >
          {!isPreview ? (
            <div className="webbuilder__region-head">
              <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
                {regionLabel}
              </Text>
              {isActive ? (
                <Text as="span" size="sm" textColor={accentColor} {...textProps}>
                  Wilayah aktif
                </Text>
              ) : null}
            </div>
          ) : null}
          {regionKey === "footer" ? regionDivider : null}
          <BuilderCanvas
            isPreview={isPreview}
            items={region.items}
            rowById={layout.rowById}
            occupiedByRow={layout.occupiedByRow}
            lastRow={layout.lastRow}
            armedComponent={isActive ? armedComponent : ""}
            disabled={disabled}
            selectedItemId={isActive ? selectedItemId : ""}
            onSelectItem={handleSelectInRegion(regionKey)}
            onCellClick={handleCellClick}
            renderPlaced={renderPlaced}
            entryFor={entryFor}
            onDeleteItem={handleDeleteItem}
            dangerColor={dangerColor}
            base={base}
            textProps={textProps}
            buttonProps={buttonProps}
            maxRows={regionKey === "header" ? region.settings.rows : 0}
            gridClassName={`webbuilder__grid--region webbuilder__grid--align-${region.settings.align}`}
            gridStyle={{ gap: `${region.settings.gap}px` }}
            activeBoxId={isActive ? activeBoxId : ""}
            onEnterBox={handleEnterBox(regionKey)}
            onSelectBox={handleSelectPlain}
            onBoxCellClick={handleCellClick}
            onSelectChild={handleSelectPlain}
            onDeleteChild={deleteItem}
          />
          {regionKey === "header" ? regionDivider : null}
        </section>
      );
    };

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
              <span className="webbuilder__drawer-openers">
                <Button
                  size="sm"
                  bgColor={openDrawer === "pages" ? accentColor : base.surface}
                  textColor={openDrawer === "pages" ? "#ffffff" : base.text}
                  onClick={() => setOpenDrawer(openDrawer === "pages" ? "" : "pages")}
                  disabled={disabled}
                  {...buttonProps}
                >
                  Halaman
                </Button>
                <Button
                  size="sm"
                  bgColor={openDrawer === "panel" ? accentColor : base.surface}
                  textColor={openDrawer === "panel" ? "#ffffff" : base.text}
                  onClick={() => setOpenDrawer(openDrawer === "panel" ? "" : "panel")}
                  disabled={disabled}
                  {...buttonProps}
                >
                  Komponen
                </Button>
              </span>
            ) : null}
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
          {openDrawer ? (
            <button
              type="button"
              className="webbuilder__drawer-backdrop"
              aria-label="Tutup panel"
              onClick={() => setOpenDrawer("")}
            />
          ) : null}
          <div
            className={
              openDrawer === "pages"
                ? "webbuilder__drawer webbuilder__drawer--left webbuilder__drawer--open"
                : "webbuilder__drawer webbuilder__drawer--left"
            }
          >
            <PageManager
              pages={pages}
              activePageId={activePageId}
              onPageChange={handleDrawerPageChange}
              onAddPage={onAddPage}
              onRequestDeletePage={onRequestDeletePage}
              onSetPageMode={onSetPageMode}
              disabled={disabled}
              base={base}
              accentColor={accentColor}
              dangerColor={dangerColor}
              textProps={textProps}
              buttonProps={buttonProps}
            />
          </div>
          {isPreview ? (
            <PageRenderer
              document={pageDocument}
              renderItem={renderPlaced}
              entryFor={entryFor}
              base={base}
              textProps={textProps}
            />
          ) : (
            <div className="webbuilder__regions">
              {activeBox ? (
                <div className="webbuilder__box-bar">
                  <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
                    {activeBox.component === "dropdownzone" ? "Mengedit isi Dropdown Zone" : "Mengedit isi Box"}
                  </Text>
                  <Button
                    size="sm"
                    bgColor={base.surface}
                    textColor={base.text}
                    onClick={handleExitBox}
                    disabled={disabled}
                    {...buttonProps}
                  >
                    Kembali
                  </Button>
                </div>
              ) : null}
              {renderRegionBlock("header")}
              <BuilderCanvas
                isPreview={isPreview}
                items={items}
                rowById={rowById}
                occupiedByRow={occupiedByRow}
                lastRow={lastRow}
                armedComponent={activeRegion === "body" ? armedComponent : ""}
                disabled={disabled}
                selectedItemId={activeRegion === "body" ? selectedItemId : ""}
                onSelectItem={handleSelectInRegion("body")}
                onCellClick={handleCellClick}
                renderPlaced={renderPlaced}
                entryFor={entryFor}
                onDeleteItem={handleDeleteItem}
                dangerColor={dangerColor}
                base={base}
                textProps={textProps}
                buttonProps={buttonProps}
                onActivate={() => {
                  setActiveRegion("body");
                  setActiveBoxId("");
                }}
                activeBoxId={activeRegion === "body" ? activeBoxId : ""}
                onEnterBox={handleEnterBox("body")}
                onSelectBox={handleSelectPlain}
                onBoxCellClick={handleCellClick}
                onSelectChild={handleSelectPlain}
                onDeleteChild={deleteItem}
              />
              {renderRegionBlock("footer")}
            </div>
          )}
          <div
            className={
              openDrawer === "panel"
                ? "webbuilder__drawer webbuilder__drawer--right webbuilder__drawer--open"
                : "webbuilder__drawer webbuilder__drawer--right"
            }
          >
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
              onArmComponent: handleDrawerArmComponent,
              disabled,
              base,
              accentColor,
              textProps,
              hideBox: Boolean(activeBox),
            }}
            propsEditorProps={{
              selectedItem,
              selectedEntry,
              items: selectedList,
              rowById: selectedLayout.rowById,
              chessLabel: selectedLayout.chessLabel,
              updateItem,
              updateItemProps,
              deleteItem: handleDeleteItem,
              onUploadImage,
              panelSliderProps,
              base,
              accentColor,
              dangerColor,
              disabled,
              textProps,
              buttonProps,
              columnLimit: selectedIsBox ? 24 : activeBox ? clampNumber(activeBox.colWidth, 1, 24, 12) : 24,
            }}
            functionEditorProps={{
              selectedItem,
              selectedEntry,
              chessLabel: selectedLayout.chessLabel,
              functions,
              web,
              updateItem,
              base,
              accentColor,
              disabled,
              textProps,
              buttonProps,
            }}
            regionSettingsProps={{
              activeRegion,
              regions: effectiveRegions,
              onRegionChange: (regionKey, nextRegion) =>
                handleRegionsChange({ ...effectiveRegions, [regionKey]: nextRegion }),
              panelSliderProps,
              base,
              accentColor,
              disabled,
              textProps,
              buttonProps,
            }}
          />
          </div>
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
