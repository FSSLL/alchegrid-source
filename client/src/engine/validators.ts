import type { Level, CellCoord, ElementID } from "../lib/types";

// Detects duplicate elements in the same row or column
export function detectConflicts(board: (ElementID | null)[][], size: number): CellCoord[] {
  const conflicts: CellCoord[] = [];
  const conflictSet = new Set<string>();

  const addConflict = (r: number, c: number) => {
    const key = `${r},${c}`;
    if (!conflictSet.has(key)) {
      conflictSet.add(key);
      conflicts.push({ row: r, col: c });
    }
  };

  // Check rows
  for (let r = 0; r < size; r++) {
    const seen = new Map<ElementID, number[]>();
    for (let c = 0; c < size; c++) {
      const el = board[r][c];
      if (el) {
        if (!seen.has(el)) seen.set(el, []);
        seen.get(el)!.push(c);
      }
    }
    seen.forEach((cols) => {
      if (cols.length > 1) {
        cols.forEach(c => addConflict(r, c));
      }
    });
  }

  // Check cols
  for (let c = 0; c < size; c++) {
    const seen = new Map<ElementID, number[]>();
    for (let r = 0; r < size; r++) {
      const el = board[r][c];
      if (el) {
        if (!seen.has(el)) seen.set(el, []);
        seen.get(el)!.push(r);
      }
    }
    seen.forEach((rows) => {
      if (rows.length > 1) {
        rows.forEach(r => addConflict(r, c));
      }
    });
  }

  return conflicts;
}

// Checks if all cells in a zone match the required ingredients exactly (order independent)
export function validateZones(board: (ElementID | null)[][], level: Level): boolean {
  for (const zone of level.zones) {
    const currentElements: string[] = [];
    let hasEmpty = false;

    for (const cell of zone.cells) {
      const el = board[cell.row][cell.col];
      if (!el) {
        hasEmpty = true;
        break;
      }
      currentElements.push(el);
    }

    if (hasEmpty) return false;

    // Sort and compare to ingredients
    const sortedCurrent = [...currentElements].sort();
    const sortedRequired = [...zone.ingredients].sort();

    if (sortedCurrent.length !== sortedRequired.length) return false;
    for (let i = 0; i < sortedCurrent.length; i++) {
      if (sortedCurrent[i] !== sortedRequired[i]) return false;
    }
  }

  return true;
}

// Check if the board is completely filled, has no conflicts, and zones are valid
export function checkWinCondition(board: (ElementID | null)[][], level: Level): boolean {
  // 1. Check if fully filled
  for (let r = 0; r < level.size; r++) {
    for (let c = 0; c < level.size; c++) {
      if (!board[r][c]) return false;
    }
  }

  // 2. Check no row/col conflicts
  const conflicts = detectConflicts(board, level.size);
  if (conflicts.length > 0) return false;

  // 3. Check zones
  if (!validateZones(board, level)) return false;

  return true;
}
