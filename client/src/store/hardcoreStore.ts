import { create } from 'zustand';

export interface LeaderboardEntry {
  id?: number;
  playerName: string;
  levelReached: number;
  totalTimeMs: number;
  createdAt: string;
}

interface HardcoreStore {
  runActive: boolean;
  currentLevel: number;
  mistakesLeft: number;
  totalTimeMs: number;
  levelStartTime: number;
  lastActivityTime: number;
  gameOverReason: 'mistakes' | 'surrender' | 'completed' | 'inactivity' | null;
  showGameOver: boolean;
  bestLevel: number;
  leaderboard: LeaderboardEntry[];
  isLoadingLeaderboard: boolean;

  startRun: () => void;
  recordMistake: () => boolean;
  completeLevel: () => void;
  surrender: () => void;
  checkInactivity: () => boolean;
  updateActivity: () => void;
  submitScore: (name: string) => Promise<void>;
  resetGameOver: () => void;
  refreshLeaderboard: () => Promise<void>;
}

export const useHardcoreStore = create<HardcoreStore>((set, get) => ({
  runActive: false,
  currentLevel: 0,
  mistakesLeft: 3,
  totalTimeMs: 0,
  levelStartTime: 0,
  lastActivityTime: 0,
  gameOverReason: null,
  showGameOver: false,
  bestLevel: 0,
  leaderboard: [],
  isLoadingLeaderboard: false,

  startRun: () => {
    const now = Date.now();
    set({
      runActive: true,
      currentLevel: 1,
      mistakesLeft: 3,
      totalTimeMs: 0,
      levelStartTime: now,
      lastActivityTime: now,
      gameOverReason: null,
      showGameOver: false,
    });
  },

  recordMistake: () => {
    const { mistakesLeft } = get();
    const newMistakes = mistakesLeft - 1;
    if (newMistakes <= 0) {
      const { currentLevel, totalTimeMs, levelStartTime } = get();
      const levelTime = Date.now() - levelStartTime;
      set({
        mistakesLeft: 0,
        runActive: false,
        totalTimeMs: totalTimeMs + levelTime,
        gameOverReason: 'mistakes',
        showGameOver: true,
        bestLevel: Math.max(get().bestLevel, currentLevel - 1),
      });
      return false;
    }
    set({ mistakesLeft: newMistakes, lastActivityTime: Date.now() });
    return true;
  },

  completeLevel: () => {
    const { currentLevel, totalTimeMs, levelStartTime } = get();
    const levelTime = Date.now() - levelStartTime;
    const newTotal = totalTimeMs + levelTime;
    const nextLevel = currentLevel + 1;

    if (nextLevel > 70) {
      set({
        runActive: false,
        currentLevel: currentLevel,
        totalTimeMs: newTotal,
        gameOverReason: 'completed',
        showGameOver: true,
        bestLevel: Math.max(get().bestLevel, currentLevel),
      });
      return;
    }

    set({
      currentLevel: nextLevel,
      totalTimeMs: newTotal,
      levelStartTime: Date.now(),
      lastActivityTime: Date.now(),
      bestLevel: Math.max(get().bestLevel, currentLevel),
    });
  },

  surrender: () => {
    const { currentLevel, totalTimeMs, levelStartTime } = get();
    const levelTime = Date.now() - levelStartTime;
    set({
      runActive: false,
      totalTimeMs: totalTimeMs + levelTime,
      gameOverReason: 'surrender',
      showGameOver: true,
      bestLevel: Math.max(get().bestLevel, currentLevel - 1),
    });
  },

  checkInactivity: () => {
    const { runActive, lastActivityTime, currentLevel, totalTimeMs, levelStartTime } = get();
    if (!runActive) return false;
    if (Date.now() - lastActivityTime > 60000) {
      const levelTime = Date.now() - levelStartTime;
      set({
        runActive: false,
        totalTimeMs: totalTimeMs + levelTime,
        gameOverReason: 'inactivity',
        showGameOver: true,
        bestLevel: Math.max(get().bestLevel, currentLevel - 1),
      });
      return true;
    }
    return false;
  },

  updateActivity: () => {
    set({ lastActivityTime: Date.now() });
  },

  submitScore: async (name: string) => {
    const { currentLevel, totalTimeMs, gameOverReason } = get();
    const levelReached = gameOverReason === 'completed' ? currentLevel : currentLevel - 1;
    if (levelReached < 1) return;

    try {
      await fetch("/api/leaderboard/hardcore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: name.trim() || "Anonymous",
          levelReached,
          totalTimeMs,
        }),
      });
      await get().refreshLeaderboard();
    } catch {
    }
  },

  resetGameOver: () => {
    set({ showGameOver: false, gameOverReason: null });
  },

  refreshLeaderboard: async () => {
    set({ isLoadingLeaderboard: true });
    try {
      const res = await fetch("/api/leaderboard/hardcore");
      const data = await res.json();
      if (data.ok && data.entries) {
        set({ leaderboard: data.entries });
      }
    } catch {
    } finally {
      set({ isLoadingLeaderboard: false });
    }
  },
}));
