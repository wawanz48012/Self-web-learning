import { useEffect } from "react";
import { defaultPropsFor } from "../../../registry/componentRegistry.js";
import { clampNumber } from "./useBuilderLayout.js";

const CONTAINER_COMPONENTS = ["box", "dropdownzone"];

const useBuilderItems = ({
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
  maxRows = 0,
  columnLimit = 24,
  insideBox = false,
}) => {
  const intervalOf = (item) => {
    const start = clampNumber(item.colStart, 1, columnLimit, 1);
    const width = clampNumber(item.colWidth, 1, columnLimit + 1 - start, 4);
    return [start, start + width - 1];
  };

  const overlapsRow = (row, start, end, excludeId) =>
    items.some((item) => {
      if (item.id === excludeId || (rowById[item.id] || 1) !== row) {
        return false;
      }
      const [from, to] = intervalOf(item);
      return start <= to && end >= from;
    });

  const updateItem = (id, changes) => {
    if (!onItemsChange) {
      return;
    }
    if (changes && (changes.colStart !== undefined || changes.colWidth !== undefined)) {
      const target = items.find((item) => item.id === id);
      if (target) {
        const start = clampNumber(
          changes.colStart !== undefined ? changes.colStart : target.colStart,
          1,
          columnLimit,
          1
        );
        const width = clampNumber(
          changes.colWidth !== undefined ? changes.colWidth : target.colWidth,
          1,
          columnLimit + 1 - start,
          4
        );
        if (overlapsRow(rowById[id] || 1, start, start + width - 1, id)) {
          return;
        }
      }
    }
    onItemsChange(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  };

  const updateItemProps = (id, changes) => {
    const target = items.find((item) => item.id === id);
    if (target) {
      updateItem(id, { props: { ...(target.props || {}), ...changes } });
    }
  };

  const deleteItem = (id) => {
    if (onItemsChange) {
      onItemsChange(items.filter((item) => item.id !== id));
    }
    if (selectedItemId === id && onSelectItem) {
      onSelectItem("");
    }
  };

  useEffect(() => {
    const handleKey = (event) => {
      if (isPreview && event.key === "Escape") {
        if (onModeChange) {
          onModeChange("edit");
        }
        return;
      }
      if (isPreview || disabled || !selectedItemId || event.key !== "Delete") {
        return;
      }
      const target = event.target;
      const tag = target && target.tagName ? target.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (target && target.isContentEditable)) {
        return;
      }
      deleteItem(selectedItemId);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isPreview, disabled, selectedItemId, onModeChange, items, onItemsChange, onSelectItem]);

  const handleCellClick = (row, col) => {
    if (isPreview || disabled || !armedComponent || !onItemsChange) {
      return;
    }
    if (insideBox && CONTAINER_COMPONENTS.includes(armedComponent)) {
      return;
    }
    const entry = entryFor(armedComponent);
    if (!entry) {
      return;
    }
    const width = clampNumber(entry.defaultCols, 1, columnLimit, 4);
    if (col + width - 1 > columnLimit) {
      return;
    }
    if (maxRows > 0 && row > maxRows) {
      return;
    }
    const occupied = (occupiedByRow && occupiedByRow[row]) || [];
    if (occupied.some(([from, to]) => col <= to && col + width - 1 >= from)) {
      return;
    }
    if (overlapsRow(row, col, col + width - 1, "")) {
      return;
    }
    const newItem = {
      id: `${armedComponent}-${Date.now()}`,
      component: armedComponent,
      colStart: col,
      colWidth: width,
      props: defaultPropsFor(entry),
      functionValue: "",
      ...(CONTAINER_COMPONENTS.includes(armedComponent) ? { children: [] } : {}),
    };
    const insertAt = items.findIndex((item) => (rowById[item.id] || 1) > row);
    const next = [...items];
    if (insertAt === -1) {
      next.push(newItem);
    } else {
      next.splice(insertAt, 0, newItem);
    }
    onItemsChange(next);
    if (onSelectItem) {
      onSelectItem(newItem.id);
    }
    if (onArmComponent) {
      onArmComponent("");
    }
    if (onPanelTabChange) {
      onPanelTabChange("props");
    }
  };

  return { updateItem, updateItemProps, deleteItem, handleCellClick };
};

export default useBuilderItems;
