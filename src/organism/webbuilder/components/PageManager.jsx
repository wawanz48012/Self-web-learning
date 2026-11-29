import React from "react";
import Button from "../../../atom/button/Button.jsx";
import Text from "../../../atom/text/Text.jsx";

const PageManager = ({
  pages,
  activePageId,
  onPageChange,
  onAddPage,
  onRequestDeletePage,
  disabled,
  base,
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
  );
};

export default PageManager;
