const COLUMN_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWX";

const clampNumber = (value, min, max, fallback) => {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, numeric));
};

const computeRows = (items) => {
  const rowById = {};
  const occupiedByRow = {};
  let currentRow = 1;
  let occupied = [];
  items.forEach((item) => {
    const start = clampNumber(item.colStart, 1, 24, 1);
    const width = clampNumber(item.colWidth, 1, 25 - start, 4);
    const end = start + width - 1;
    const overlaps = occupied.some(([from, to]) => start <= to && end >= from);
    if (overlaps) {
      currentRow += 1;
      occupied = [];
    }
    rowById[item.id] = currentRow;
    occupied.push([start, end]);
    occupiedByRow[currentRow] = occupied;
  });
  return { rowById, occupiedByRow, lastRow: items.length > 0 ? currentRow : 0 };
};

const useBuilderLayout = (items) => {
  const { rowById, occupiedByRow, lastRow } = computeRows(items);
  const chessLabel = (item) => {
    const row = rowById[item.id] || 1;
    const col = clampNumber(item.colStart, 1, 24, 1);
    return `${row}${COLUMN_LETTERS[col - 1]}`;
  };
  return { rowById, occupiedByRow, lastRow, chessLabel };
};

export { COLUMN_LETTERS, clampNumber, computeRows };
export default useBuilderLayout;
