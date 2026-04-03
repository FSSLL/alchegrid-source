import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PlayerState } from '../lib/types';

interface PlayerStore extends PlayerState {
  progressIndex: number;
  starsByLevel: Record<number, number>;
  redeemedCodes: string[];
  unlimitedHints: boolean;
  tutorialDismissed: boolean;
  seenWorlds: number[];
  completeLevel: (globalLevel: number, stars: number) => void;
  getStars: (globalLevel: number) => number;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  addHint: (amount: number) => void;
  usePaidHint: () => boolean;
  useDailyFreeHint: () => boolean;
  markCodeRedeemed: (codeHash: string) => void;
  activateUnlimitedHints: () => void;
  dismissTutorialPopup: () => void;
  markWorldSeen: (worldIndex: number) => void;
}

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      coins: 100,
      hintBalance: 3,
      lastDailyFreeHint: '',
      lastDailyAdHint: '',
      progressIndex: 0,
      starsByLevel: {},
      redeemedCodes: [],
      unlimitedHints: false,
      tutorialDismissed: false,
      seenWorlds: [],

      completeLevel: (globalLevel: number, stars: number) => {
        const { progressIndex, starsByLevel } = get();
        const updates: Partial<PlayerStore> = {};
        if (globalLevel > progressIndex) {
          updates.progressIndex = globalLevel;
        }
        const currentStars = starsByLevel[globalLevel] || 0;
        if (stars > currentStars) {
          updates.starsByLevel = { ...starsByLevel, [globalLevel]: stars };
        }
        set(updates as any);
      },

      getStars: (globalLevel: number) => {
        return get().starsByLevel[globalLevel] || 0;
      },

      addCoins: (amount) => set((state) => ({ coins: state.coins + amount })),
      
      spendCoins: (amount) => {
        const { coins } = get();
        if (coins >= amount) {
          set({ coins: coins - amount });
          return true;
        }
        return false;
      },

      addHint: (amount) => set((state) => ({ hintBalance: state.hintBalance + amount })),

      usePaidHint: () => {
        const { hintBalance, unlimitedHints } = get();
        if (unlimitedHints) return true;
        if (hintBalance > 0) {
          set({ hintBalance: hintBalance - 1 });
          return true;
        }
        return false;
      },

      markCodeRedeemed: (codeHash: string) => {
        const { redeemedCodes } = get();
        if (!redeemedCodes.includes(codeHash)) {
          set({ redeemedCodes: [...redeemedCodes, codeHash] });
        }
      },

      activateUnlimitedHints: () => {
        set({ unlimitedHints: true });
      },

      dismissTutorialPopup: () => {
        set({ tutorialDismissed: true });
      },

      markWorldSeen: (worldIndex: number) => {
        const { seenWorlds } = get();
        if (!seenWorlds.includes(worldIndex)) {
          set({ seenWorlds: [...seenWorlds, worldIndex] });
        }
      },

      useDailyFreeHint: () => {
        const today = new Date().toISOString().split('T')[0];
        const { lastDailyFreeHint, hintBalance } = get();
        
        if (hintBalance === 0 && lastDailyFreeHint !== today) {
          set({ lastDailyFreeHint: today });
          // Give them a hint and immediately use it
          return true; 
        }
        return false;
      }
    }),
    {
      name: 'logic-game-player-storage',
      version: 2,
      migrate: (persisted: any, version: number) => {
        if (version === 0) {
          persisted.progressIndex = 0;
          persisted.starsByLevel = {};
        }
        if (version < 2) {
          persisted.seenWorlds = [];
        }
        return persisted;
      },
    }
  )
);
