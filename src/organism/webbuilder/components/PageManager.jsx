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
  onTogglePageEnabled,
  disabled,
  base,
  accentColor = "#f97316",
  dangerColor,
  textProps,
  buttonProps,
}) => {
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
        const isEnabled = page.enabled !== false;
        return (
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
                <span className="webbuilder__page-sub">
                  {isBuiltin ? "Bawaan" : page.id === activePageId ? "terpilih" : "template page"}
                  {isBuiltin ? (isEnabled ? " · aktif" : " · nonaktif") : ""}
                </span>
              </span>
            </Button>
            {isBuiltin ? (
              <span className="webbuilder__page-toggle">
                <Toggle
                  checked={isEnabled}
                  onChange={(next) => onTogglePageEnabled && onTogglePageEnabled(page.id, next)}
                  onColor={accentColor}
                  offColor={base.border}
                  thumbColor="#ffffff"
                  disabled={disabled}
                  aria-label={`Aktifkan halaman ${page.label}`}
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
