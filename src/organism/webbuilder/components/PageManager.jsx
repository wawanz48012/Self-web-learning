import React from "react";
import Button from "../../../atom/button/Button.jsx";
import Text from "../../../atom/text/Text.jsx";
import Toggle from "../../../atom/toggle/Toggle.jsx";

const PageManager = ({
  pages,
  activePageId,
  onPageChange,
  onAddPage,
  onRequestDeletePage,
  onSetPageMode,
  disabled,
  base,
  accentColor = "#f97316",
  dangerColor,
  textProps,
  buttonProps,
}) => {
  const replacementOptions = pages.filter((page) => !page.isBuiltin);
  return (
    <aside className="webbuilder__pages">
      <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
        Halaman
      </Text>
      <Button fullWidth className="webbuilder__add-page" bgTransparency={100} textColor={base.text} onClick={onAddPage} disabled={disabled} {...buttonProps}>
        + Buat Page Baru
      </Button>
      {pages.map((page) => {
        const isBuiltin = Boolean(page.isBuiltin);
        const pageMode = page.mode === "webbuilder" ? "webbuilder" : "template";
        const replacementSlug = page.replacementSlug || "";
        return (
          <div
            key={page.id}
            className={page.id === activePageId ? "webbuilder__page-row webbuilder__page-row--active" : "webbuilder__page-row"}
          >
            <div className="webbuilder__page-main">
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
                  <span className="webbuilder__page-sub">
                    {isBuiltin ? "Bawaan" : page.id === activePageId ? "terpilih" : "template page"}
                    {isBuiltin ? (pageMode === "webbuilder" ? " · WebBuilder" : " · Template") : ""}
                  </span>
                </span>
              </Button>
              {isBuiltin && pageMode === "webbuilder" ? (
                <select
                  className="webbuilder__page-replacement"
                  value={replacementSlug}
                  disabled={disabled || replacementOptions.length === 0}
                  onChange={(event) => onSetPageMode && onSetPageMode(page.id, "webbuilder", event.target.value)}
                  aria-label={`Halaman pengganti untuk ${page.label}`}
                >
                  <option value="">Pilih halaman pengganti</option>
                  {replacementOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
            {isBuiltin ? (
              <span className="webbuilder__page-toggle">
                <Toggle
                  checked={pageMode === "webbuilder"}
                  onChange={(next) =>
                    onSetPageMode &&
                    onSetPageMode(page.id, next ? "webbuilder" : "template", next ? replacementSlug : "")
                  }
                  onColor={accentColor}
                  offColor={base.border}
                  thumbColor="#ffffff"
                  disabled={disabled}
                  aria-label={`Pakai halaman WebBuilder untuk ${page.label}`}
                />
              </span>
            ) : (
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
            )}
          </div>
        );
      })}
    </aside>
  );
};

export default PageManager;
