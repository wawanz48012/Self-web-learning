import { useEffect } from "react";
import { defaultPropsFor } from "../../../registry/componentRegistry.js";
import { clampNumber } from "./useBuilderLayout.js";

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
  isPreview,
  disabled,
  onModeChange,
}) => {
  const updateItem = (id, changes) => {
    if (onItemsChange) {
      onItemsChange(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
    }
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
    const entry = entryFor(armedComponent);
    if (!entry) {
      return;
    }
    const width = clampNumber(entry.defaultCols, 1, 24, 4);
    if (col + width - 1 > 24) {
      return;
    }
    const newItem = {
      id: `${armedComponent}-${Date.now()}`,
      component: armedComponent,
      colStart: col,
      colWidth: width,
      props: defaultPropsFor(entry),
      functionValue: "",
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
