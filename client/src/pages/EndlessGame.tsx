import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useGameStore } from "../store/gameStore";
import { useEndlessStore } from "../store/endlessStore";
import { generateEndlessLevel } from "../data/endlessLevels";
import { Board } from "../components/game/Board";
import { Inventory } from "../components/game/Inventory";
import { ZoneTooltip } from "../components/game/ZoneTooltip";
import { ElementIcon } from "../components/game/ElementIcon";
import { motion, AnimatePresence } from "framer-motion";
import { Infinity, Clock, Flag, Zap, Target } from "lucide-react";
import { DndContext, DragOverlay, pointerWithin, DragEndEvent, DragStartEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { useToast } from "@/hooks/use-toast";

export default function EndlessGame() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const {
    level, board, status, hintedCells, conflicts,
    activeElement, selectedZone,
    initGame, setActiveElement, placeElement, removeElement, setSelectedZone, stopTimer,
  } = useGameStore();
  const {
    runActive, levelsCompleted, totalScore, totalTimeMs, levelStartTime,
    skillTracker, currentDifficulty, levelMistakes,
    recordMistake, completeLevel, surrender, checkInactivity, updateActivity,
  } = useEndlessStore();

  const [activeDragElement, setActiveDragElement] = useState<string | null>(null);
  const [flashMistake, setFlashMistake] = useState(false);
  const [elapsedDisplay, setElapsedDisplay] = useState(0);
  const [lastLevelScore, setLastLevelScore] = useState<number | null>(null);
  const prevBoardRef = useRef<string>("");
  const levelLoadedRef = useRef<number>(-1);
  const mistakeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scoreTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 3 } })
  );

  useEffect(() => {
    if (!runActive) {
      setLocation("/endless");
      return;
    }

    if (levelLoadedRef.current !== levelsCompleted) {
      const gridSize = skillTracker.currentGridSize;
      const levelData = generateEndlessLevel(gridSize, currentDifficulty, levelsCompleted);
      initGame(levelData);
      levelLoadedRef.current = levelsCompleted;
      prevBoardRef.current = "";
    }
  }, [runActive, levelsCompleted]);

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
      if (scoreTimeoutRef.current) clearTimeout(scoreTimeoutRef.current);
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
            recordMistake();
            toast({
              title: "Conflict!",
              description: "Duplicate element in the same row or column. -5 points.",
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
      const prevScore = useEndlessStore.getState().totalScore;
      setTimeout(() => {
        const { nextGridSize, nextDifficulty } = completeLevel();
        const newScore = useEndlessStore.getState().totalScore;
        const earned = newScore - prevScore;
        setLastLevelScore(earned);
        if (scoreTimeoutRef.current) clearTimeout(scoreTimeoutRef.current);
        scoreTimeoutRef.current = setTimeout(() => setLastLevelScore(null), 2000);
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

  const gridSize = skillTracker.currentGridSize;

  if (!level) return null;

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} collisionDetection={pointerWithin}>
      <div className={`min-h-screen bg-transparent flex flex-col items-center py-6 px-4 overflow-hidden relative ${flashMistake ? 'animate-pulse' : ''}`}>
        <div className="w-full max-w-md mx-auto mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Infinity className="w-5 h-5 text-[#3aa7ff]" />
              <h1 className="text-lg font-bold" data-testid="text-endless-level">Level {levelsCompleted + 1}</h1>
              <span className="text-xs font-bold text-[#3aa7ff] bg-[#3aa7ff]/10 px-2 py-0.5 rounded-full" data-testid="text-endless-grid-size">
                {gridSize}x{gridSize}
              </span>
            </div>
            <button
              onClick={handleSurrender}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-500 text-xs font-bold border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-colors"
              data-testid="button-endless-surrender"
            >
              <Flag className="w-3.5 h-3.5" />
              Surrender
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 bg-[#3aa7ff]/10 px-3 py-1.5 rounded-full border border-[#3aa7ff]/30">
              <Zap className="w-4 h-4 text-[#3aa7ff]" />
              <span className="font-bold text-sm text-[#3aa7ff]" data-testid="text-endless-score">{totalScore}</span>
            </div>

            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-mono text-sm bg-white dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
              <Clock className="w-4 h-4" />
              <span data-testid="text-endless-timer">{formatTime(elapsedDisplay)}</span>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
              <Target className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-bold text-muted-foreground" data-testid="text-endless-completed">{levelsCompleted} done</span>
            </div>
          </div>
        </div>

        <div className="relative flex-1 flex flex-col items-center justify-center w-full max-w-lg">
          <Board />
          <div className="h-12 w-full flex items-center justify-center">
            <ZoneTooltip zone={selectedZone} onClose={() => setSelectedZone(null)} />
          </div>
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
                className="bg-[#3aa7ff] text-white rounded-3xl p-8 text-center shadow-2xl"
              >
                <h2 className="text-2xl font-bold">Level Complete!</h2>
                {lastLevelScore !== null && (
                  <p className="text-white/90 mt-1 text-lg font-bold">+{lastLevelScore} pts</p>
                )}
                <p className="text-white/70 mt-1 text-sm">Loading next level...</p>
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
