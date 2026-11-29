import React from "react";
import Button from "../../../atom/button/Button.jsx";
import Text from "../../../atom/text/Text.jsx";
import { COLUMN_LETTERS, clampNumber } from "../hooks/useBuilderLayout.js";

const BuilderCanvas = ({
  isPreview,
  items,
  rowById,
  occupiedByRow,
  lastRow,
  armedComponent,
  disabled,
  selectedItemId,
  onSelectItem,
  onCellClick,
  renderPlaced,
  entryFor,
  onDeleteItem,
  dangerColor,
  base,
  textProps,
  buttonProps,
  maxRows = 0,
  gridClassName = "",
  gridStyle = {},
  onActivate,
}) => {
  const rowLimit = maxRows > 0 ? maxRows : lastRow + 1;
  const renderDefaultPlaced = (item) => {
    const entry = entryFor(item.component);
    return (
      <div className="webbuilder__placed-default">
        <Text as="span" size="sm" bold textColor={base.text} {...textProps}>
          {entry ? entry.label : item.component}
        </Text>
      </div>
    );
  };

  const renderFrame = () => {
    if (isPreview) {
      return null;
    }
    const frame = [];
    for (let col = 1; col <= 24; col += 1) {
      frame.push(
        <span
          key={`letter-${col}`}
          className="webbuilder__frame-letter"
          style={{ gridColumn: `${col + 1} / span 1`, gridRow: 1 }}
        >
          {COLUMN_LETTERS[col - 1]}
        </span>
      );
    }
    for (let row = 1; row <= rowLimit; row += 1) {
      frame.push(
        <span
          key={`number-${row}`}
          className="webbuilder__frame-number"
          style={{ gridColumn: "1 / span 1", gridRow: row + 1 }}
        >
          {row}
        </span>
      );
    }
    return frame;
  };

  const renderCells = () => {
    if (isPreview || !armedComponent) {
      return null;
    }
    const armedEntry = entryFor(armedComponent);
    if (!armedEntry) {
      return null;
    }
    const armedWidth = clampNumber(armedEntry.defaultCols, 1, 24, 4);
    const cells = [];
    for (let row = 1; row <= rowLimit; row += 1) {
      const occupied = occupiedByRow[row] || [];
      for (let col = 1; col <= 24; col += 1) {
        const end = col + armedWidth - 1;
        const taken = end > 24 || occupied.some(([from, to]) => col <= to && end >= from);
        if (!taken) {
          cells.push(
            <button
              key={`cell-${row}-${col}`}
              type="button"
              className={armedComponent ? "webbuilder__cell webbuilder__cell--armed" : "webbuilder__cell"}
              style={{ gridColumn: `${col + 1} / span 1`, gridRow: row + 1 }}
              disabled={disabled || !armedComponent}
              onClick={() => onCellClick(row, col)}
              aria-label={`Petak ${row}${COLUMN_LETTERS[col - 1]}`}
            >
              +
            </button>
          );
        }
      }
    }
    return cells;
  };

  return (
    <section className="webbuilder__canvas" onClick={onActivate}>
      <div
        className={`${isPreview ? "webbuilder__grid" : "webbuilder__grid webbuilder__grid--frame"} ${gridClassName}`.trim()}
        style={gridStyle}
      >
        {renderFrame()}
        {items.map((item) => {
          const start = clampNumber(item.colStart, 1, 24, 1);
          const width = clampNumber(item.colWidth, 1, 25 - start, 4);
          const isSelected = item.id === selectedItemId;
          return (
            <div
              key={item.id}
              className={isSelected && !isPreview ? "webbuilder__item webbuilder__item--selected" : "webbuilder__item"}
              style={{
                gridColumn: isPreview ? `${start} / span ${width}` : `${start + 1} / span ${width}`,
                ...(isPreview ? {} : { gridRow: (rowById[item.id] || 1) + 1 }),
              }}
              onClick={() => !isPreview && onSelectItem && onSelectItem(item.id)}
            >
              {renderPlaced ? renderPlaced(item) : renderDefaultPlaced(item)}
              {!isPreview && isSelected ? (
                <span className="webbuilder__item-tools">
                  <Button
                    size="sm"
                    shape="circle"
                    variant="danger"
                    bgColor={dangerColor}
                    onClick={(event) => {
                      event.stopPropagation();
                      onDeleteItem(item.id);
                    }}
                    disabled={disabled}
                    aria-label="Hapus komponen"
                    {...buttonProps}
                  >
                    ×
                  </Button>
                </span>
              ) : null}
            </div>
          );
        })}
        {renderCells()}
      </div>
    </section>
  );
};

export default BuilderCanvas;
