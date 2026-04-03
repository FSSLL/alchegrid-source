import { create } from 'zustand';

export interface EndlessLeaderboardEntry {
  id?: number;
  playerName: string;
  totalScore: number;
  levelsCompleted: number;
  totalMistakes: number;
  totalTimeMs: number;
  highestGrid: number;
  createdAt: string;
}

const GRID_POINTS: Record<number, number> = { 4: 1, 5: 2, 6: 3, 7: 5 };

function calculateSpeedMultiplier(solveTimeMs: number, gridSize: number): number {
  const thresholds: Record<number, number> = { 4: 60000, 5: 90000, 6: 150000, 7: 240000 };
  const target = thresholds[gridSize] || 60000;
  const ratio = target / Math.max(solveTimeMs, 1000);
  return Math.max(0.5, Math.min(3.0, ratio));
}

function calculateLevelScore(gridSize: number, solveTimeMs: number, mistakes: number): number {
  const base = GRID_POINTS[gridSize] || 1;
  const speedMult = calculateSpeedMultiplier(solveTimeMs, gridSize);
  const mistakePenalty = mistakes * 5;
  return Math.round(base * 100 * speedMult - mistakePenalty);
}

interface SkillTracker {
  recentSolveTimes: number[];
  recentMistakes: number[];
  currentGridSize: number;
  levelsAtCurrentGrid: number;
}

function getSkillScore(tracker: SkillTracker): number {
  if (tracker.recentSolveTimes.length === 0) return 0;
  const thresholds: Record<number, number> = { 4: 60000, 5: 90000, 6: 150000, 7: 240000 };
  const target = thresholds[tracker.currentGridSize] || 60000;
  const avgTime = tracker.recentSolveTimes.reduce((a, b) => a + b, 0) / tracker.recentSolveTimes.length;
  const avgMistakes = tracker.recentMistakes.reduce((a, b) => a + b, 0) / tracker.recentMistakes.length;
  const speedScore = Math.max(0, (target - avgTime) / target);
  const accuracyScore = Math.max(0, 1 - avgMistakes * 0.3);
  return speedScore * 0.6 + accuracyScore * 0.4;
}

function shouldUpgradeGrid(tracker: SkillTracker): boolean {
  if (tracker.currentGridSize >= 7) return false;
  const skill = getSkillScore(tracker);
  if (tracker.recentSolveTimes.length >= 3 && skill > 0.6) return true;
  if (tracker.levelsAtCurrentGrid >= 15) return true;
  if (tracker.levelsAtCurrentGrid >= 8 && skill > 0.3) return true;
  return false;
}

function getDifficultyForLevel(levelsCompleted: number, tracker: SkillTracker): number {
  const baseProgress = Math.min(1, levelsCompleted / 30);
  const skill = getSkillScore(tracker);
  return Math.min(1, baseProgress * 0.5 + skill * 0.5);
}

interface EndlessStore {
  runActive: boolean;
  levelsCompleted: number;
  totalScore: number;
  totalMistakes: number;
  levelMistakes: number;
  totalTimeMs: number;
  levelStartTime: number;
  lastActivityTime: number;
  gameOverReason: 'timer' | 'surrender' | null;
  showGameOver: boolean;
  bestScore: number;
  leaderboard: EndlessLeaderboardEntry[];
  isLoadingLeaderboard: boolean;
  skillTracker: SkillTracker;
  currentDifficulty: number;

  startRun: () => void;
  recordMistake: () => void;
  completeLevel: () => { nextGridSize: number; nextDifficulty: number };
  surrender: () => void;
  checkInactivity: () => boolean;
  updateActivity: () => void;
  submitScore: (name: string) => Promise<boolean>;
  resetGameOver: () => void;
  refreshLeaderboard: () => Promise<void>;
  getCurrentGridSize: () => number;
}

export const useEndlessStore = create<EndlessStore>((set, get) => ({
  runActive: false,
  levelsCompleted: 0,
  totalScore: 0,
  totalMistakes: 0,
  levelMistakes: 0,
  totalTimeMs: 0,
  levelStartTime: 0,
  lastActivityTime: 0,
  gameOverReason: null,
  showGameOver: false,
  bestScore: 0,
  leaderboard: [],
  isLoadingLeaderboard: false,
  skillTracker: {
    recentSolveTimes: [],
    recentMistakes: [],
    currentGridSize: 4,
    levelsAtCurrentGrid: 0,
  },
  currentDifficulty: 0,

  startRun: () => {
    const now = Date.now();
    set({
      runActive: true,
      levelsCompleted: 0,
      totalScore: 0,
      totalMistakes: 0,
      levelMistakes: 0,
      totalTimeMs: 0,
      levelStartTime: now,
      lastActivityTime: now,
      gameOverReason: null,
      showGameOver: false,
      skillTracker: {
        recentSolveTimes: [],
        recentMistakes: [],
        currentGridSize: 4,
        levelsAtCurrentGrid: 0,
      },
      currentDifficulty: 0,
    });
  },

  recordMistake: () => {
    set(s => ({
      levelMistakes: s.levelMistakes + 1,
      totalMistakes: s.totalMistakes + 1,
      lastActivityTime: Date.now(),
    }));
  },

  completeLevel: () => {
    const state = get();
    const levelTime = Date.now() - state.levelStartTime;
    const newTotalTime = state.totalTimeMs + levelTime;
    const gridSize = state.skillTracker.currentGridSize;
    const levelScore = calculateLevelScore(gridSize, levelTime, state.levelMistakes);

    const newSolveTimes = [...state.skillTracker.recentSolveTimes, levelTime].slice(-5);
    const newMistakes = [...state.skillTracker.recentMistakes, state.levelMistakes].slice(-5);
    let newGridSize = state.skillTracker.currentGridSize;
    let newLevelsAtGrid = state.skillTracker.levelsAtCurrentGrid + 1;

    const updatedTracker: SkillTracker = {
      recentSolveTimes: newSolveTimes,
      recentMistakes: newMistakes,
      currentGridSize: newGridSize,
      levelsAtCurrentGrid: newLevelsAtGrid,
    };

    if (shouldUpgradeGrid(updatedTracker)) {
      const gridSizes = [4, 5, 6, 7];
      const idx = gridSizes.indexOf(newGridSize);
      if (idx < gridSizes.length - 1) {
        newGridSize = gridSizes[idx + 1];
        newLevelsAtGrid = 0;
      }
      updatedTracker.currentGridSize = newGridSize;
      updatedTracker.levelsAtCurrentGrid = newLevelsAtGrid;
    }

    const newLevelsCompleted = state.levelsCompleted + 1;
    const difficulty = getDifficultyForLevel(newLevelsCompleted, updatedTracker);
    const newTotalScore = state.totalScore + levelScore;

    const now = Date.now();
    set({
      levelsCompleted: newLevelsCompleted,
      totalScore: newTotalScore,
      totalTimeMs: newTotalTime,
      levelStartTime: now,
      lastActivityTime: now,
      levelMistakes: 0,
      skillTracker: updatedTracker,
      currentDifficulty: difficulty,
      bestScore: Math.max(state.bestScore, newTotalScore),
    });

    return { nextGridSize: newGridSize, nextDifficulty: difficulty };
  },

  surrender: () => {
    const { totalTimeMs, levelStartTime, totalScore } = get();
    const levelTime = Date.now() - levelStartTime;
    set({
      runActive: false,
      totalTimeMs: totalTimeMs + levelTime,
      gameOverReason: 'surrender',
      showGameOver: true,
      bestScore: Math.max(get().bestScore, totalScore),
    });
  },

  checkInactivity: () => {
    const { runActive, lastActivityTime, totalTimeMs, levelStartTime, totalScore } = get();
    if (!runActive) return false;
    if (Date.now() - lastActivityTime > 60000) {
      const levelTime = Date.now() - levelStartTime;
      set({
        runActive: false,
        totalTimeMs: totalTimeMs + levelTime,
        gameOverReason: 'timer',
        showGameOver: true,
        bestScore: Math.max(get().bestScore, totalScore),
      });
      return true;
    }
    return false;
  },

  updateActivity: () => {
    set({ lastActivityTime: Date.now() });
  },

  submitScore: async (name: string) => {
    const { levelsCompleted, totalScore, totalMistakes, totalTimeMs, skillTracker } = get();
    if (levelsCompleted < 1) return false;
    if (totalScore < 0) return false;

    try {
      const res = await fetch("/api/leaderboard/endless", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: name.trim() || "Anonymous",
          totalScore,
          levelsCompleted,
          totalMistakes,
          totalTimeMs,
          highestGrid: skillTracker.currentGridSize,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        await get().refreshLeaderboard();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  resetGameOver: () => {
    set({ showGameOver: false, gameOverReason: null });
  },

  refreshLeaderboard: async () => {
    set({ isLoadingLeaderboard: true });
    try {
      const res = await fetch("/api/leaderboard/endless");
      const data = await res.json();
      if (data.ok && data.entries) {
        set({ leaderboard: data.entries });
      }
    } catch {
    } finally {
      set({ isLoadingLeaderboard: false });
    }
  },

  getCurrentGridSize: () => {
    return get().skillTracker.currentGridSize;
  },
}));
