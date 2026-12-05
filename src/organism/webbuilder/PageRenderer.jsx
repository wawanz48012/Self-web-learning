import React, { useEffect, useRef, useState } from "react";
import Divider from "../../atom/divider/Divider.jsx";
import Text from "../../atom/text/Text.jsx";
import { clampNumber } from "./hooks/useBuilderLayout.js";
import { regionBackgroundStyle } from "./hooks/useBuilderRegions.js";
import { boxBackgroundStyle, isContainerComponent } from "./pageDocument.js";
import "./PageRenderer.css";

const CLICK_FUNCTIONS = new Set([
  "navigate",
  "filter-category",
  "bookmark",
  "unlock-contact",
  "login",
  "logout",
  "chapter-prev",
  "chapter-next",
  "pagination",
  "submit-comment",
  "image-upload",
]);

const NATIVE_INTERACTIVE_COMPONENTS = new Set([
  "button",
  "input",
  "searchbar",
  "formfield",
  "slider",
  "toggle",
  "radio",
  "header",
  "footer",
  "novelgrid",
  "productlist",
  "commentsection",
]);

const isLargePhotoItem = (item) => {
  if (!item || item.component !== "photoplace") {
    return false;
  }
  const itemProps = item.props || {};
  if (!itemProps.src) {
    return false;
  }
  if (itemProps.shape === "circle") {
    return false;
  }
  const diameter = Number(itemProps.diameter);
  return !Number.isFinite(diameter) || diameter > 64;
};

const findFirstLargePhotoId = (pageDocument) => {
  const visitItems = (items) => {
    for (const item of items || []) {
      if (isLargePhotoItem(item)) {
        return item.id;
      }
      const childId = visitItems(item.children || []);
      if (childId) {
        return childId;
      }
    }
    return "";
  };
  const headerId = visitItems(pageDocument && pageDocument.header ? pageDocument.header.items : []);
  if (headerId) {
    return headerId;
  }
  const bodyId = visitItems(pageDocument && pageDocument.body ? pageDocument.body.items : []);
  if (bodyId) {
    return bodyId;
  }
  return visitItems(pageDocument && pageDocument.footer ? pageDocument.footer.items : []);
};

const DropdownZone = ({ item, renderLeaf, regionKey = "" }) => {
  const [open, setOpen] = useState(false);
  const zoneRef = useRef(null);
  const boxCols = clampNumber(item.colWidth, 1, 24, 12);
  const gap = Math.min(32, Math.max(0, Number(item.props && item.props.gap) || 0));
  const children = item.children || [];

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const handlePointer = (event) => {
      if (zoneRef.current && !zoneRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  if (children.length === 0) {
    return null;
  }

  const handlePanelClick = (event) => {
    const target = event.target;
    if (!target || !target.closest) {
      return;
    }
    if (target.closest("input, textarea, select, [contenteditable]")) {
      return;
    }
    if (target.closest("button, a")) {
      setOpen(false);
    }
  };

  const zoneClasses = [
    "webbuilder__dropdownzone",
    regionKey === "header" ? "webbuilder__dropdownzone--header" : "",
    open ? "webbuilder__dropdownzone--open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={zoneClasses} ref={zoneRef}>
      <button
        type="button"
        className="webbuilder__dropdownzone-button"
        aria-label="Menu"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(!open)}
      >
        ≡
      </button>
      <div
        className={open ? "webbuilder__dropdownzone-panel webbuilder__dropdownzone-panel--open" : "webbuilder__dropdownzone-panel"}
        style={boxBackgroundStyle(item.props)}
        onClick={handlePanelClick}
      >
        <div
          className="webbuilder__box-grid webbuilder__dropdownzone-grid"
          style={{ gridTemplateColumns: `repeat(${boxCols}, minmax(0, 1fr))`, gap: `${gap}px` }}
        >
          {children.map((child) => {
            const start = clampNumber(child.colStart, 1, boxCols, 1);
            const width = clampNumber(child.colWidth, 1, boxCols + 1 - start, 4);
            return (
              <div
                key={child.id}
                className="webbuilder__item"
                style={{ gridColumn: `${start} / span ${width}` }}
              >
                {renderLeaf(child)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const PageRenderer = ({ document: pageDocument, renderItem, entryFor, base, textProps = {} }) => {
  const doc = pageDocument || {};
  const firstLargePhotoId = findFirstLargePhotoId(doc);
  const renderDefaultItem = (item) => {
    const entry = entryFor ? entryFor(item.component) : null;
    return (
      <div className="webbuilder__placed-default">
        <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
          {entry ? entry.label : item.component}
        </Text>
      </div>
    );
  };

  const withImagePriority = (item) => {
    if (!item || item.component !== "photoplace") {
      return item;
    }
    const isPriority = item.id === firstLargePhotoId;
    return {
      ...item,
      props: {
        ...(item.props || {}),
        loading: isPriority ? "eager" : "lazy",
        fetchPriority: isPriority ? "high" : "auto",
      },
    };
  };

  const handleFunctionClick = (event) => {
    if (event.target !== event.currentTarget) {
      return;
    }
    const target = event.currentTarget.querySelector(
      "[data-function-target], button, a, input, select, textarea, article, [role='button']"
    );
    if (target && target !== event.currentTarget && typeof target.click === "function") {
      target.click();
    }
  };

  const handleFunctionKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  const renderLeaf = (item) => {
    const preparedItem = withImagePriority(item);
    const rendered = renderItem ? renderItem(preparedItem) : renderDefaultItem(preparedItem);
    const hasClickFunction = CLICK_FUNCTIONS.has(item.functionValue || "");
    if (!hasClickFunction || NATIVE_INTERACTIVE_COMPONENTS.has(item.component)) {
      return rendered;
    }
    return (
      <div
        className="webbuilder__function-target"
        role="button"
        tabIndex={0}
        data-function-value={item.functionValue}
        onClick={handleFunctionClick}
        onKeyDown={handleFunctionKeyDown}
      >
        {rendered}
      </div>
    );
  };

  const renderBox = (item) => {
    const boxCols = clampNumber(item.colWidth, 1, 24, 12);
    const gap = Math.min(32, Math.max(0, Number(item.props && item.props.gap) || 0));
    return (
      <div className="webbuilder__box" style={boxBackgroundStyle(item.props)}>
        <div
          className="webbuilder__box-grid"
          style={{ gridTemplateColumns: `repeat(${boxCols}, minmax(0, 1fr))`, gap: `${gap}px` }}
        >
          {(item.children || []).map((child) => {
            const start = clampNumber(child.colStart, 1, boxCols, 1);
            const width = clampNumber(child.colWidth, 1, boxCols + 1 - start, 4);
            return (
              <div
                key={child.id}
                className="webbuilder__item"
                style={{ gridColumn: `${start} / span ${width}` }}
              >
                {renderLeaf(child)}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderContainer = (item, regionKey = "") =>
    item.component === "dropdownzone" ? (
      <DropdownZone item={item} renderLeaf={renderLeaf} regionKey={regionKey} />
    ) : (
      renderBox(item)
    );

  const itemClassName = (item) =>
    item.component === "dropdownzone" ? "webbuilder__item webbuilder__item--dropdownzone" : "webbuilder__item";

  const renderItems = (items) => (
    <div className="webbuilder__grid">
      {(items || []).map((item) => {
        const start = clampNumber(item.colStart, 1, 24, 1);
        const width = clampNumber(item.colWidth, 1, 25 - start, 4);
        return (
          <div key={item.id} className={itemClassName(item)} style={{ gridColumn: `${start} / span ${width}` }}>
            {isContainerComponent(item.component) ? renderContainer(item) : renderLeaf(item)}
          </div>
        );
      })}
    </div>
  );

  const renderRegion = (regionKey) => {
    const region = doc[regionKey];
    if (!region || !region.enabled) {
      return null;
    }
    const settings = region.settings || {};
    const dividerSettings = settings.divider || {};
    const regionDivider = dividerSettings.show ? (
      <Divider
        thickness={dividerSettings.thickness}
        color={dividerSettings.color}
        pattern={dividerSettings.pattern}
      />
    ) : null;
    const regionClasses = [
      "webbuilder__region",
      `webbuilder__region--${regionKey}`,
      regionKey === "header" && settings.sticky ? "webbuilder__region--sticky" : "",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <section className={regionClasses} style={regionBackgroundStyle(settings, base)}>
        {regionKey === "footer" ? regionDivider : null}
        <div className={`webbuilder__grid webbuilder__grid--region webbuilder__grid--align-${settings.align || "center"}`} style={{ gap: `${settings.gap || 0}px` }}>
          {(region.items || []).map((item) => {
            const start = clampNumber(item.colStart, 1, 24, 1);
            const width = clampNumber(item.colWidth, 1, 25 - start, 4);
            return (
              <div key={item.id} className={itemClassName(item)} style={{ gridColumn: `${start} / span ${width}` }}>
                {isContainerComponent(item.component) ? renderContainer(item, regionKey) : renderLeaf(item)}
              </div>
            );
          })}
        </div>
        {regionKey === "header" ? regionDivider : null}
      </section>
    );
  };

  return (
    <div className="webbuilder__regions">
      {renderRegion("header")}
      {renderItems(doc.body && doc.body.items)}
      {renderRegion("footer")}
    </div>
  );
};

export default PageRenderer;
