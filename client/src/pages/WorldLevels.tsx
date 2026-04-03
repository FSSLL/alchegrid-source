import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Lock, Star, CheckCircle2, Info } from "lucide-react";
import { Link } from "wouter";
import { WORLD_INFO, LEVELS_PER_WORLD, worldToGlobal, getLevelData, isWorldUnlocked, getWorldStars } from "../lib/levelRegistry";
import { usePlayerStore } from "../store/playerStore";
import { useGameStore } from "../store/gameStore";
import { WorldIntroCard } from "../components/game/WorldIntroCard";

export default function WorldLevels() {
  const params = useParams<{ worldNumber: string }>();
  const worldNumber = parseInt(params.worldNumber || "1", 10);
  const worldIndex = worldNumber - 1;
  const world = WORLD_INFO[worldIndex];
  const { progressIndex, starsByLevel, seenWorlds, markWorldSeen } = usePlayerStore();
  const { initGame } = useGameStore();
  const [, setLocation] = useLocation();

  const isFirstVisit = world ? !seenWorlds.includes(worldIndex) : false;
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    if (world && isFirstVisit) {
      setShowIntro(true);
    }
  }, [worldIndex]);

  const handleCloseIntro = () => {
    setShowIntro(false);
    markWorldSeen(worldIndex);
  };

  if (!world || !isWorldUnlocked(worldIndex, progressIndex, starsByLevel)) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <p>World not found</p>
      </div>
    );
  }

  const handleLevelClick = (levelInWorld: number) => {
    const globalLevel = worldToGlobal(worldIndex, levelInWorld);
    const canPlay = true;
    if (!canPlay) return;

    const levelData = getLevelData(globalLevel);
    if (!levelData) return;

    initGame(levelData);
    setLocation(`/game/${globalLevel}`);
  };

  const prevWorld = worldIndex > 0 ? WORLD_INFO[worldIndex - 1] : undefined;

  return (
    <div className="min-h-screen bg-transparent flex flex-col p-6 relative overflow-hidden">

      <div className="flex items-center gap-4 mb-6 relative z-10">
        <Link href="/worlds" className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-800" data-testid="link-back-worlds">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" data-testid="text-world-title">{world.name}</h1>
          <p className="text-xs text-white/70 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">{world.size}x{world.size} Grid • {world.elements.length} Elements</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md mx-auto relative z-10"
      >
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="flex items-center gap-2 flex-1 py-2 px-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-semibold text-amber-600 dark:text-amber-400" data-testid="text-world-star-count">
              {getWorldStars(worldIndex, starsByLevel)} / {LEVELS_PER_WORLD * 3} Stars
            </span>
          </div>
          <button
            onClick={() => setShowIntro(true)}
            className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 transition-colors shadow-sm"
            data-testid="button-world-info"
            title="About this world"
          >
            <Info className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-3">
          {Array.from({ length: LEVELS_PER_WORLD }, (_, i) => {
            const levelInWorld = i + 1;
            const globalLevel = worldToGlobal(worldIndex, levelInWorld);
            const isCompleted = globalLevel <= progressIndex;
            const isCurrent = globalLevel === progressIndex + 1;
            const isLocked = false;

            return (
              <motion.button
                key={levelInWorld}
                whileTap={!isLocked ? { scale: 0.9 } : {}}
                onClick={() => handleLevelClick(levelInWorld)}
                disabled={isLocked}
                className={`
                  relative w-full aspect-square rounded-xl flex flex-col items-center justify-center font-bold text-lg transition-all border-2
                  ${isCompleted
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 cursor-pointer hover:shadow-md'
                    : isCurrent
                      ? 'bg-primary/10 border-primary text-primary cursor-pointer hover:shadow-md ring-2 ring-primary/30'
                      : 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 cursor-not-allowed'
                  }
                `}
                data-testid={`button-level-${levelInWorld}`}
              >
                {isLocked ? (
                  <Lock className="w-4 h-4" />
                ) : (
                  <>
                    <span>{levelInWorld}</span>
                    {isCompleted && (
                      <div className="flex gap-[1px] mt-0.5">
                        {[1, 2, 3].map(s => (
                          <Star
                            key={s}
                            className={`w-[10px] h-[10px] ${
                              s <= (starsByLevel[globalLevel] || 0)
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {showIntro && (
        <WorldIntroCard
          world={world}
          prevWorldName={prevWorld?.name}
          isFirstVisit={isFirstVisit}
          onClose={handleCloseIntro}
        />
      )}
    </div>
  );
}
