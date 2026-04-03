import { useGameStore } from "../../store/gameStore";
import { usePlayerStore } from "../../store/playerStore";
import { Timer, Coins, Lightbulb, RotateCcw, Star, Infinity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export function TopBar() {
  const { elapsedTime, status, hintMode, toggleHintMode, initGame, level } = useGameStore();
  const { coins, hintBalance, unlimitedHints, usePaidHint, useDailyFreeHint } = usePlayerStore();
  const { toast } = useToast();

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleHintClick = () => {
    if (status !== 'playing') return;

    if (hintMode) {
      toggleHintMode();
      return;
    }

    if (unlimitedHints) {
      toggleHintMode();
      toast({ title: "Hint Activated", description: "Select any cell to reveal its correct element." });
      return;
    }

    if (hintBalance > 0) {
      usePaidHint();
      toggleHintMode();
      toast({ title: "Hint Activated", description: "Select any cell to reveal its correct element." });
    } else if (useDailyFreeHint()) {
      toggleHintMode();
      toast({ title: "Daily Free Hint!", description: "Select any cell to reveal its correct element." });
    } else {
      toast({ 
        title: "No hints remaining", 
        description: "You need more hints to use this feature.",
        variant: "destructive"
      });
    }
  };

  const threeStarLimit = level?.starThresholds.three ?? 60;
  const twoStarLimit = level?.starThresholds.two ?? 120;
  const oneStarBuffer = Math.round(twoStarLimit * 0.5);
  const maxLimit = twoStarLimit + oneStarBuffer;

  const threeStarPct = (threeStarLimit / maxLimit) * 100;
  const twoStarPct = (twoStarLimit / maxLimit) * 100;

  const getProgressWidth = () => Math.min((elapsedTime / maxLimit) * 100, 100);
  const getStarCount = () => {
    if (elapsedTime <= threeStarLimit) return 3;
    if (elapsedTime <= twoStarLimit) return 2;
    return 1;
  };

  return (
    <div className="w-full max-w-md mx-auto mb-8 px-4 space-y-3">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 px-3 py-1.5 rounded-full font-bold text-sm border border-amber-200 dark:border-amber-800/50">
          <Coins className="w-4 h-4" />
          <span>{coins}</span>
        </div>

        <button 
          onClick={handleHintClick}
          className={`
            flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-sm transition-all
            ${hintMode 
              ? 'bg-primary text-primary-foreground shadow-md scale-105 ring-4 ring-primary/20' 
              : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 hover:bg-emerald-100'}
          `}
        >
          <Lightbulb className={`w-4 h-4 ${hintMode ? 'animate-pulse' : ''}`} />
          {unlimitedHints ? <Infinity className="w-4 h-4" /> : <span>{hintBalance}</span>}
        </button>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-mono text-sm bg-white dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
            <Timer className="w-4 h-4" />
            <span>{formatTime(elapsedTime)}</span>
          </div>
          
          <button 
            onClick={() => level && initGame(level)}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors bg-white dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700"
            title="Restart Level"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Star Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between items-center px-1">
          <div className="flex gap-0.5">
            {[1, 2, 3].map((s) => (
              <Star 
                key={s} 
                className={`w-3 h-3 ${s <= getStarCount() ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-700'}`} 
              />
            ))}
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase">
            {getStarCount()} Star Pace
          </span>
        </div>
        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
          <div className="absolute top-0 bottom-0 w-px bg-slate-300 dark:bg-slate-600 z-10" style={{ left: `${threeStarPct}%` }} />
          <div className="absolute top-0 bottom-0 w-px bg-slate-300 dark:bg-slate-600 z-10" style={{ left: `${twoStarPct}%` }} />
          <motion.div 
            className={`h-full ${
              elapsedTime <= threeStarLimit ? 'bg-emerald-500' : 
              elapsedTime <= twoStarLimit ? 'bg-amber-500' : 'bg-rose-500'
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${getProgressWidth()}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>
    </div>
  );
}
