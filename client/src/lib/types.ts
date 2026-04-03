export type ElementID = string;

export type CellCoord = { row: number; col: number };

export type Zone = {
  id: string;
  recipeName: string | null;
  ingredients: ElementID[];
  cells: CellCoord[];
};

export type Level = {
  id: string;
  worldId: string;
  size: number;
  elements: ElementID[];
  zones: Zone[];
  canonicalSolution: ElementID[][];
  starThresholds: { three: number; two: number };
};

export type World = {
  id: string;
  name: string;
  size: number;
  elements: ElementID[];
  comingSoon?: boolean;
};

export type LevelState = {
  board: (ElementID | null)[][];
  hintedCells: Record<string, ElementID>;
  adHintUsed: boolean;
  paidHintsUsed: number;
  startTime: number;
};

export type PlayerState = {
  coins: number;
  hintBalance: number;
  lastDailyFreeHint: string;
  lastDailyAdHint: string;
};
