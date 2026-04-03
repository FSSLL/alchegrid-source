import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useGameStore } from "../store/gameStore";
import { useHardcoreStore } from "../store/hardcoreStore";
import { getHardcoreLevel } from "../data/hardcoreLevels";
import { Board } from "../components/game/Board";
import { Inventory } from "../components/game/Inventory";
import { ElementIcon } from "../components/game/ElementIcon";
import { motion, AnimatePresence } from "framer-motion";
import { Skull, Heart, Clock, Flag } from "lucide-react";
import { DndContext, DragOverlay, pointerWithin, DragEndEvent, DragStartEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { useToast } from "@/hooks/use-toast";

export default function HardcoreGame() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const {
    level, board, status, hintedCells, conflicts,
    activeElement,
    initGame, setActiveElement, placeElement, removeElement, stopTimer,
  } = useGameStore();
  const {
    runActive, currentLevel, mistakesLeft, totalTimeMs, levelStartTime,
    recordMistake, completeLevel, surrender, checkInactivity, updateActivity,
  } = useHardcoreStore();

  const [activeDragElement, setActiveDragElement] = useState<string | null>(null);

  const [flashMistake, setFlashMistake] = useState(false);
  const [elapsedDisplay, setElapsedDisplay] = useState(0);
  const prevBoardRef = useRef<string>("");
  const levelLoadedRef = useRef<number>(0);
  const mistakeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 3 } })
  );

  useEffect(() => {
    if (!runActive) {
      setLocation("/hardcore");
      return;
    }

    if (levelLoadedRef.current !== currentLevel) {
      const levelData = getHardcoreLevel(currentLevel);
      if (levelData) {
        initGame(levelData);
        levelLoadedRef.current = currentLevel;
        prevBoardRef.current = "";
      }
    }
  }, [runActive, currentLevel]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (runActive && levelStartTime > 0) {
        const levelElapsed = Date.now() - levelStartTime;
        setElapsedDisplay(Math.floor((totalTimeMs + levelElapsed) / 1000));
      }
    }, 200);
    return () => clearInterval(timer);
  }, [runActive, levelStartTime, totalTimeMs]);

  useEffect(() => {
    const inactivityCheck = setInterval(() => {
      if (checkInactivity()) {
        toast({ title: "Run ended", description: "Inactive for over 60 seconds.", variant: "destructive" });
      }
    }, 5000);
    return () => clearInterval(inactivityCheck);
  }, []);

  useEffect(() => {
    return () => {
      if (mistakeTimeoutRef.current) clearTimeout(mistakeTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!level || status !== 'playing' || !runActive) return;

    const boardStr = JSON.stringify(board);
    if (boardStr === prevBoardRef.current) return;

    const prevBoard = prevBoardRef.current ? JSON.parse(prevBoardRef.current) : null;
    prevBoardRef.current = boardStr;

    if (!prevBoard) return;

    updateActivity();

    if (conflicts.length === 0) return;

    for (let r = 0; r < level.size; r++) {
      for (let c = 0; c < level.size; c++) {
        const prev = prevBoard[r][c];
        const curr = board[r][c];
        if (curr && curr !== prev) {
          const isInConflict = conflicts.some(cf => cf.row === r && cf.col === c);
          if (isInConflict) {
            setFlashMistake(true);
            const alive = recordMistake();
            toast({
              title: alive ? `Conflict! ${useHardcoreStore.getState().mistakesLeft} lives left` : "Game Over!",
              description: alive ? "Duplicate element in the same row or column." : "You've used all 3 lives.",
              variant: "destructive",
              duration: 2000,
            });
            if (mistakeTimeoutRef.current) clearTimeout(mistakeTimeoutRef.current);
            mistakeTimeoutRef.current = setTimeout(() => {
              setFlashMistake(false);
            }, 400);
            return;
          }
        }
      }
    }
  }, [board, conflicts]);

  useEffect(() => {
    if (status === 'won' && runActive) {
      stopTimer();
      setTimeout(() => {
        completeLevel();
      }, 800);
    }
  }, [status]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragElement(event.active.data.current?.element || null);

    updateActivity();
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragElement(null);

    const { active, over } = event;
    const sourceData = active.data.current;
    const element = sourceData?.element;

    if (!over) {
      if (sourceData?.type === 'cell-element') {
        removeElement(sourceData.row, sourceData.col);
      }
      return;
    }

    const row = over.data.current?.row;
    const col = over.data.current?.col;

    if (element && row !== undefined && col !== undefined) {
      if (hintedCells[`${row},${col}`]) return;

      if (sourceData?.type === 'cell-element' && (sourceData.row !== row || sourceData.col !== col)) {
        const targetElement = useGameStore.getState().board[row][col];
        const sourceRow = sourceData.row;
        const sourceCol = sourceData.col;
        removeElement(sourceRow, sourceCol);
        if (targetElement && !hintedCells[`${sourceRow},${sourceCol}`]) {
          const prev = useGameStore.getState().activeElement;
          setActiveElement(targetElement);
          placeElement(sourceRow, sourceCol);
          setActiveElement(prev);
        }
      }

      const prev = useGameStore.getState().activeElement;
      setActiveElement(element);
      placeElement(row, col);
      setActiveElement(prev);
    }
  };

  const handleSurrender = () => {
    surrender();
    stopTimer();
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (!level) return null;

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} collisionDetection={pointerWithin}>
      <div className={`min-h-screen bg-transparent flex flex-col items-center py-6 px-4 overflow-hidden relative ${flashMistake ? 'animate-pulse' : ''}`}>
        <div className="w-full max-w-md mx-auto mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Skull className="w-5 h-5 text-rose-500" />
              <h1 className="text-lg font-bold" data-testid="text-hardcore-level">Level {currentLevel}</h1>
            </div>
            <button
              onClick={handleSurrender}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-500 text-xs font-bold border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-colors"
              data-testid="button-surrender"
            >
              <Flag className="w-3.5 h-3.5" />
              Surrender
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              {[0, 1, 2].map(i => (
                <Heart
                  key={i}
                  className={`w-6 h-6 transition-all ${
                    i < mistakesLeft
                      ? 'text-rose-500 fill-rose-500'
                      : 'text-slate-300 dark:text-slate-700'
                  }`}
                  data-testid={`heart-${i}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-mono text-sm bg-white dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
              <Clock className="w-4 h-4" />
              <span data-testid="text-hardcore-timer">{formatTime(elapsedDisplay)}</span>
            </div>

            <div className="text-xs font-bold text-muted-foreground bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
              {currentLevel}/70
            </div>
          </div>
        </div>

        <div className="relative flex-1 flex flex-col items-center justify-center w-full max-w-lg">
          <Board />
          <Inventory />
        </div>

        <AnimatePresence>
          {status === 'won' && runActive && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 dark:bg-slate-950/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="bg-emerald-500 text-white rounded-3xl p-8 text-center shadow-2xl"
              >
                <h2 className="text-2xl font-bold">Level {currentLevel} Clear!</h2>
                <p className="text-emerald-100 mt-1">Loading next level...</p>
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
