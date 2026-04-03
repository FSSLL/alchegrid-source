import { create } from 'zustand';
import { Level, ElementID, CellCoord, Zone } from '../lib/types';
import { checkWinCondition, detectConflicts } from '../engine/validators';
import confetti from 'canvas-confetti';

interface GameState {
  level: Level | null;
  board: (ElementID | null)[][];
  hintedCells: Record<string, ElementID>;
  status: 'idle' | 'playing' | 'won';
  activeElement: ElementID | null;
  hintMode: boolean;
  conflicts: CellCoord[];
  selectedZone: Zone | null;
  startTime: number;
  elapsedTime: number;
  timerInterval: number | null;

  // Actions
  initGame: (level: Level) => void;
  setActiveElement: (el: ElementID | null) => void;
  setSelectedZone: (zone: Zone | null) => void;
  toggleHintMode: () => void;
  placeElement: (r: number, c: number) => void;
  removeElement: (r: number, c: number) => void;
  revealHint: (r: number, c: number) => void;
  tick: () => void;
  stopTimer: () => void;
  
  // Computed (getters)
  getInventoryCounts: () => Record<ElementID, number>;
}

export const useGameStore = create<GameState>((set, get) => ({
  level: null,
  board: [],
  hintedCells: {},
  status: 'idle',
  activeElement: null,
  selectedZone: null,
  hintMode: false,
  conflicts: [],
  startTime: 0,
  elapsedTime: 0,
  timerInterval: null,

  initGame: (level: Level) => {
    const { timerInterval } = get();
    if (timerInterval) window.clearInterval(timerInterval);

    const emptyBoard = Array(level.size).fill(null).map(() => Array(level.size).fill(null));
    
    const interval = window.setInterval(() => get().tick(), 1000);

    set({
      level,
      board: emptyBoard,
      hintedCells: {},
      status: 'playing',
      activeElement: null,
      selectedZone: null,
      hintMode: false,
      conflicts: [],
      startTime: Date.now(),
      elapsedTime: 0,
      timerInterval: interval
    });
  },

  tick: () => {
    const { status, startTime } = get();
    if (status === 'playing') {
      set({ elapsedTime: Math.floor((Date.now() - startTime) / 1000) });
    }
  },

  stopTimer: () => {
    const { timerInterval } = get();
    if (timerInterval) {
      window.clearInterval(timerInterval);
      set({ timerInterval: null });
    }
  },

  setActiveElement: (el) => set({ activeElement: el, hintMode: false }),
  
  setSelectedZone: (zone) => set({ selectedZone: zone }),

  toggleHintMode: () => set(state => ({ hintMode: !state.hintMode, activeElement: null, selectedZone: null })),

  placeElement: (r, c) => {
    const { board, level, activeElement, hintedCells, status } = get();
    if (status !== 'playing' || !level || !activeElement) return;
    
    // Don't overwrite hints
    if (hintedCells[`${r},${c}`]) return;

    // Check inventory count before placing
    const counts = get().getInventoryCounts();
    if (counts[activeElement] <= 0 && board[r][c] !== activeElement) return;

    const newBoard = board.map(row => [...row]);
    newBoard[r][c] = activeElement;

    const conflicts = detectConflicts(newBoard, level.size);
    const won = checkWinCondition(newBoard, level);

    set({ board: newBoard, conflicts });

    if (won) {
      get().stopTimer();
      set({ status: 'won', activeElement: null, hintMode: false });
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']
      });
    }
  },

  removeElement: (r, c) => {
    const { board, level, hintedCells, status } = get();
    if (status !== 'playing' || !level) return;
    
    if (hintedCells[`${r},${c}`]) return;

    const newBoard = board.map(row => [...row]);
    newBoard[r][c] = null;

    const conflicts = detectConflicts(newBoard, level.size);
    set({ board: newBoard, conflicts });
  },

  revealHint: (r, c) => {
    const { board, level, hintedCells, status } = get();
    if (status !== 'playing' || !level) return;
    if (hintedCells[`${r},${c}`]) return;

    const correctElement = level.canonicalSolution[r][c];
    
    const newBoard = board.map(row => [...row]);
    newBoard[r][c] = correctElement;
    
    const newHinted = { ...hintedCells, [`${r},${c}`]: correctElement };
    
    const conflicts = detectConflicts(newBoard, level.size);
    const won = checkWinCondition(newBoard, level);

    set({ 
      board: newBoard, 
      hintedCells: newHinted, 
      hintMode: false,
      conflicts 
    });

    if (won) {
      get().stopTimer();
      set({ status: 'won' });
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
  },

  getInventoryCounts: () => {
    const { board, level } = get();
    if (!level) return {};

    const maxPerElement = level.size;
    const counts: Record<string, number> = {};
    
    level.elements.forEach(el => {
      counts[el] = maxPerElement;
    });

    board.forEach(row => {
      row.forEach(cell => {
        if (cell && counts[cell] !== undefined) {
          counts[cell]--;
        }
      });
    });

    return counts;
  }
}));
