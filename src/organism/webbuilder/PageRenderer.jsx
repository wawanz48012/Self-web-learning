import React from "react";
import Divider from "../../atom/divider/Divider.jsx";
import Text from "../../atom/text/Text.jsx";
import { clampNumber } from "./hooks/useBuilderLayout.js";
import { regionBackgroundStyle } from "./hooks/useBuilderRegions.js";
import { boxBackgroundStyle } from "./pageDocument.js";

const PageRenderer = ({ document: pageDocument, renderItem, entryFor, base, textProps = {} }) => {
  const doc = pageDocument || {};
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

  const renderLeaf = (item) => (renderItem ? renderItem(item) : renderDefaultItem(item));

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

  const renderItems = (items) => (
    <div className="webbuilder__grid">
      {(items || []).map((item) => {
        const start = clampNumber(item.colStart, 1, 24, 1);
        const width = clampNumber(item.colWidth, 1, 25 - start, 4);
        return (
          <div key={item.id} className="webbuilder__item" style={{ gridColumn: `${start} / span ${width}` }}>
            {item.component === "box" ? renderBox(item) : renderLeaf(item)}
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
              <div key={item.id} className="webbuilder__item" style={{ gridColumn: `${start} / span ${width}` }}>
                {item.component === "box" ? renderBox(item) : renderLeaf(item)}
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
