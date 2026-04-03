import { useEffect, useState } from "react";
import { useGameStore } from "../store/gameStore";
import { usePlayerStore } from "../store/playerStore";
import { Board } from "../components/game/Board";
import { Inventory } from "../components/game/Inventory";
import { TopBar } from "../components/game/TopBar";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Star, Award } from "lucide-react";
import { DndContext, DragOverlay, pointerWithin, DragEndEvent, DragStartEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { ElementIcon } from "../components/game/ElementIcon";
import { ZoneTooltip } from "../components/game/ZoneTooltip";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useParams } from "wouter";
import { getLevelData, globalToWorld } from "../lib/levelRegistry";


interface GameProps {
  isCommunityLevel?: boolean;
  backPath?: string;
}

export default function Game({ isCommunityLevel = false, backPath: overrideBackPath }: GameProps = {}) {
  const params = useParams<{ globalLevel: string }>();
  const currentGlobalLevel = isCommunityLevel ? 0 : parseInt(params.globalLevel || "1", 10);
  const worldData = isCommunityLevel ? { worldIndex: 0, levelInWorld: 0 } : globalToWorld(currentGlobalLevel);
  const { worldIndex, levelInWorld } = worldData;

  const { initGame, status, elapsedTime, level, hintedCells, placeElement, setActiveElement, removeElement, selectedZone, setSelectedZone } = useGameStore();
  const { addCoins, completeLevel, progressIndex } = usePlayerStore();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [activeDragElement, setActiveDragElement] = useState<string | null>(null);

  const [rewardGiven, setRewardGiven] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3,
      },
    })
  );

  useEffect(() => {
    if (isCommunityLevel) return;
    const levelData = getLevelData(currentGlobalLevel);
    if (levelData) {
      initGame(levelData);
      setRewardGiven(false);
    }
  }, [currentGlobalLevel, isCommunityLevel]);

  useEffect(() => {
    if (status === 'won' && level && !rewardGiven) {
      let stars = 1;
      if (elapsedTime <= level.starThresholds.three) stars = 3;
      else if (elapsedTime <= level.starThresholds.two) stars = 2;
      if (!isCommunityLevel) {
        addCoins(stars * 10);
        completeLevel(currentGlobalLevel, stars);
      }
      setRewardGiven(true);
    }
  }, [status, level, rewardGiven]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragElement(event.active.data.current?.element || null);

  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragElement(null);
    const { active, over } = event;

    const sourceData = active.data.current;
    const element = sourceData?.element;

    if (!over) {
      if (sourceData?.type === 'cell-element') {
        const { row, col } = sourceData;
        removeElement(row, col);
        toast({
          title: "Element Removed",
          description: "Element returned to inventory.",
          duration: 1500
        });
      }
      return;
    }

    const row = over.data.current?.row;
    const col = over.data.current?.col;

    if (element && row !== undefined && col !== undefined) {
      if (hintedCells[`${row},${col}`]) {
        toast({
          title: "Cell is locked",
          description: "This is a hint and cannot be changed.",
          variant: "destructive",
          duration: 2000
        });
        return;
      }

      if (sourceData?.type === 'cell-element' && (sourceData.row !== row || sourceData.col !== col)) {
        const targetElement = useGameStore.getState().board[row][col];
        const sourceRow = sourceData.row;
        const sourceCol = sourceData.col;

        removeElement(sourceRow, sourceCol);

        if (targetElement && !hintedCells[`${sourceRow},${sourceCol}`]) {
          const previousActive = useGameStore.getState().activeElement;
          setActiveElement(targetElement);
          placeElement(sourceRow, sourceCol);
          setActiveElement(previousActive);
        }
      }

      const previousActive = useGameStore.getState().activeElement;
      setActiveElement(element);
      placeElement(row, col);
      setActiveElement(previousActive);
    }
  };

  const handleNextLevel = () => {
    if (isCommunityLevel) {
      setLocation(overrideBackPath || "/community");
      return;
    }
    const nextGlobal = currentGlobalLevel + 1;
    const nextLevelData = getLevelData(nextGlobal);
    if (nextLevelData) {
      setLocation(`/game/${nextGlobal}`);
    } else {
      setLocation(`/worlds/${worldIndex + 1}`);
    }
  };

  const handleRetry = () => {
    if (level) {
      initGame(level);
      setRewardGiven(false);
    }
  };

  const backPath = overrideBackPath || `/worlds/${worldIndex + 1}`;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      collisionDetection={pointerWithin}
    >
      <div className="min-h-screen bg-transparent flex flex-col items-center py-8 px-4 overflow-hidden relative">
        <div className="w-full max-w-md mx-auto mb-6 flex items-center justify-between px-2" style={{ marginTop: '-15px' }}>
          <a href={backPath} onClick={(e) => { e.preventDefault(); setLocation(backPath); }} className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-800" data-testid="link-back">
            <ArrowLeft className="w-5 h-5" />
          </a>
          <h1 className="text-xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] truncate max-w-[200px] text-center" data-testid="text-level-title">
            {isCommunityLevel ? (level?.id ? 'Community Level' : 'Test Play') : `Level ${levelInWorld}`}
          </h1>
          <div className="w-9" />
        </div>

        <div style={{ marginTop: '-15px' }}>
          <TopBar />
        </div>

        <div className="relative flex-1 flex flex-col items-center justify-center w-full max-w-lg" style={{ marginTop: '-20px' }}>
          <Board />
          <div className="h-12 w-full flex items-center justify-center">
            <ZoneTooltip zone={selectedZone} onClose={() => setSelectedZone(null)} />
          </div>
          <div style={{ marginTop: '5px' }}>
            <Inventory />
          </div>
        </div>

        <AnimatePresence>
          {status === 'won' && level && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center max-w-sm w-full mx-4"
              >
                <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 rounded-full flex items-center justify-center mb-6">
                  <Award className="w-10 h-10" />
                </div>

                <h2 className="text-3xl font-bold mb-2" data-testid="text-win-title">Level Complete!</h2>
                <p className="text-slate-500 dark:text-slate-400 mb-8 font-mono" data-testid="text-win-time">
                  Time: {Math.floor(elapsedTime / 60)}:{Math.floor(elapsedTime % 60).toString().padStart(2, '0')}
                </p>

                <div className="flex gap-2 mb-8">
                  {[1, 2, 3].map(star => {
                    const active =
                      (star === 1) ||
                      (star === 2 && elapsedTime <= level.starThresholds.two) ||
                      (star === 3 && elapsedTime <= level.starThresholds.three);

                    return (
                      <motion.div
                        key={star}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: star * 0.15, type: 'spring' }}
                      >
                        <Star
                          className={`w-10 h-10 ${active ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200 dark:fill-slate-800 dark:text-slate-800'}`}
                        />
                      </motion.div>
                    )
                  })}
                </div>

                <div className="flex gap-4 w-full">
                  <Button variant="outline" className="flex-1" onClick={handleRetry} data-testid="button-retry">
                    Retry
                  </Button>
                  <Button className="flex-1" onClick={handleNextLevel} data-testid="button-next-level">
                    {isCommunityLevel
                      ? "Back"
                      : getLevelData(currentGlobalLevel + 1) ? "Next Level" : "Back to World"
                    }
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <DragOverlay dropAnimation={null}>
          {activeDragElement ? (
            <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-2xl ring-2 ring-primary scale-110">
              <ElementIcon element={activeDragElement} className="w-10 h-10" />
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}
