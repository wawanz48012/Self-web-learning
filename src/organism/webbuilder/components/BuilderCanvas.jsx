import React from "react";
import Button from "../../../atom/button/Button.jsx";
import Text from "../../../atom/text/Text.jsx";
import { COLUMN_LETTERS, clampNumber, computeRows } from "../hooks/useBuilderLayout.js";
import { boxBackgroundStyle, isContainerComponent } from "../pageDocument.js";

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
  activeBoxId = "",
  onEnterBox,
  onSelectBox,
  onBoxCellClick,
  onSelectChild,
  onDeleteChild,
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

  const renderLeaf = (item) => (renderPlaced ? renderPlaced(item) : renderDefaultPlaced(item));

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
    if (isPreview || !armedComponent || activeBoxId) {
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

  const renderBoxCells = (box, boxCols, boxOccupiedByRow, boxLastRow) => {
    if (isPreview || !armedComponent || isContainerComponent(armedComponent)) {
      return null;
    }
    const armedEntry = entryFor(armedComponent);
    if (!armedEntry) {
      return null;
    }
    const armedWidth = clampNumber(armedEntry.defaultCols, 1, boxCols, 4);
    const cells = [];
    for (let row = 1; row <= boxLastRow + 1; row += 1) {
      const occupied = boxOccupiedByRow[row] || [];
      for (let col = 1; col <= boxCols; col += 1) {
        const end = col + armedWidth - 1;
        const taken = end > boxCols || occupied.some(([from, to]) => col <= to && end >= from);
        if (!taken) {
          cells.push(
            <button
              key={`box-cell-${box.id}-${row}-${col}`}
              type="button"
              className="webbuilder__cell webbuilder__cell--armed"
              style={{ gridColumn: `${col} / span 1`, gridRow: row }}
              disabled={disabled}
              onClick={(event) => {
                event.stopPropagation();
                if (onBoxCellClick) {
                  onBoxCellClick(row, col);
                }
              }}
              aria-label={`Petak ${box.component === "dropdownzone" ? "Dropdown Zone" : "Box"} ${row}${COLUMN_LETTERS[col - 1]}`}
            >
              +
            </button>
          );
        }
      }
    }
    return cells;
  };

  const renderBox = (item) => {
    const isDropdownZone = item.component === "dropdownzone";
    const boxCols = clampNumber(item.colWidth, 1, 24, 12);
    const children = item.children || [];
    const isActiveBox = item.id === activeBoxId;
    const { rowById: childRowById, occupiedByRow: childOccupiedByRow, lastRow: childLastRow } = computeRows(children);
    const gap = Math.min(32, Math.max(0, Number(item.props && item.props.gap) || 0));
    return (
      <div
        className={`${isActiveBox && !isPreview ? "webbuilder__box webbuilder__box--active" : "webbuilder__box"}${isDropdownZone ? " webbuilder__dropdownzone-edit" : ""}`}
        style={boxBackgroundStyle(item.props)}
        onClick={(event) => {
          if (isPreview) {
            return;
          }
          event.stopPropagation();
          if (isActiveBox) {
            if (onSelectBox) {
              onSelectBox(item.id);
            }
          } else if (onEnterBox) {
            onEnterBox(item.id);
          }
        }}
      >
        {isDropdownZone && !isPreview ? <span className="webbuilder__zone-marker">≡ Dropdown Zone</span> : null}
        <div
          className="webbuilder__box-grid"
          style={{ gridTemplateColumns: `repeat(${boxCols}, minmax(0, 1fr))`, gap: `${gap}px` }}
        >
          {children.map((child) => {
            const start = clampNumber(child.colStart, 1, boxCols, 1);
            const width = clampNumber(child.colWidth, 1, boxCols + 1 - start, 4);
            const isSelected = child.id === selectedItemId;
            return (
              <div
                key={child.id}
                className={isSelected && !isPreview ? "webbuilder__item webbuilder__item--selected" : "webbuilder__item"}
                style={{
                  gridColumn: `${start} / span ${width}`,
                  ...(isPreview ? {} : { gridRow: childRowById[child.id] || 1 }),
                }}
                onClick={(event) => {
                  if (isPreview) {
                    return;
                  }
                  event.stopPropagation();
                  if (isActiveBox && onSelectChild) {
                    onSelectChild(child.id);
                  } else if (onEnterBox) {
                    onEnterBox(item.id);
                  }
                }}
              >
                {renderLeaf(child)}
                {!isPreview && isSelected && isActiveBox ? (
                  <span className="webbuilder__item-tools">
                    <Button
                      size="sm"
                      shape="circle"
                      variant="danger"
                      bgColor={dangerColor}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (onDeleteChild) {
                          onDeleteChild(child.id);
                        }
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
          {isActiveBox ? renderBoxCells(item, boxCols, childOccupiedByRow, childLastRow) : null}
        </div>
        {children.length === 0 && !isPreview ? (
          <Text as="span" size="sm" textColor={base.muted} {...textProps}>
            {isDropdownZone
              ? isActiveBox
                ? "Dropdown Zone aktif. Pilih komponen lalu klik petak (+) di dalam Dropdown Zone."
                : "Dropdown Zone kosong. Klik untuk mengisi."
              : isActiveBox
                ? "Box aktif. Pilih komponen lalu klik petak (+) di dalam Box."
                : "Box kosong. Klik untuk mengisi."}
          </Text>
        ) : null}
      </div>
    );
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
          const isBox = isContainerComponent(item.component);
          return (
            <div
              key={item.id}
              className={isSelected && !isPreview ? "webbuilder__item webbuilder__item--selected" : "webbuilder__item"}
              style={{
                gridColumn: isPreview ? `${start} / span ${width}` : `${start + 1} / span ${width}`,
                ...(isPreview ? {} : { gridRow: (rowById[item.id] || 1) + 1 }),
              }}
              onClick={() => !isPreview && !isBox && onSelectItem && onSelectItem(item.id)}
            >
              {isBox ? renderBox(item) : renderLeaf(item)}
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
