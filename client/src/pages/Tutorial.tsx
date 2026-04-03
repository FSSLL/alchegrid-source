import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Gamepad2, Award, Star } from "lucide-react";
import { useLocation } from "wouter";
import { ElementIcon } from "../components/game/ElementIcon";
import { Board } from "../components/game/Board";
import { Inventory } from "../components/game/Inventory";
import { TopBar } from "../components/game/TopBar";
import { ZoneTooltip } from "../components/game/ZoneTooltip";
import { useGameStore } from "../store/gameStore";
import { useToast } from "@/hooks/use-toast";
import { DndContext, DragOverlay, pointerWithin, DragEndEvent, DragStartEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { Button } from "@/components/ui/button";
import { Level } from "../lib/types";

const TUTORIAL_LEVEL: Level = {
  id: "tutorial-practice",
  worldId: "tutorial",
  size: 4,
  elements: ["Wind", "Earth", "Fire", "Water"],
  starThresholds: { three: 120, two: 240 },
  canonicalSolution: [
    ["Fire", "Earth", "Wind", "Water"],
    ["Earth", "Fire", "Water", "Wind"],
    ["Wind", "Water", "Earth", "Fire"],
    ["Water", "Wind", "Fire", "Earth"],
  ],
  zones: [
    { id: "tz1", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 1, col: 0 }, { row: 1, col: 1 }] },
    { id: "tz2", recipeName: "Ice", ingredients: ["Water", "Wind"], cells: [{ row: 0, col: 3 }, { row: 1, col: 3 }] },
    { id: "tz3", recipeName: "Dust", ingredients: ["Earth", "Wind"], cells: [{ row: 0, col: 1 }, { row: 0, col: 2 }] },
    { id: "tz4", recipeName: "Fire", ingredients: ["Fire"], cells: [{ row: 0, col: 0 }] },
    { id: "tz5", recipeName: "Clay", ingredients: ["Water", "Earth", "Fire"], cells: [{ row: 1, col: 2 }, { row: 2, col: 2 }, { row: 3, col: 2 }] },
    { id: "tz6", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 3, col: 0 }, { row: 3, col: 1 }] },
    { id: "tz7", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 2, col: 3 }, { row: 3, col: 3 }] },
    { id: "tz8", recipeName: "Ice", ingredients: ["Water", "Wind"], cells: [{ row: 2, col: 0 }, { row: 2, col: 1 }] },
  ],
};

const SLIDES = [
  {
    id: "welcome",
    title: "Welcome to Alchegrid!",
    content: (
      <div className="space-y-4 text-center">
        <p className="text-white/90 text-sm leading-relaxed">
          Alchegrid is a strategic puzzle game that combines <span className="text-amber-400 font-semibold">elemental alchemy</span> with grid-based logic.
        </p>
        <p className="text-white/70 text-sm leading-relaxed">
          Your goal is to fill every cell on the board while following two simple rules:
        </p>
        <div className="space-y-3 text-left mx-auto max-w-[280px]">
          <div className="flex items-start gap-3 bg-white/10 rounded-xl p-3">
            <span className="text-amber-400 font-bold text-lg mt-[-2px]">1</span>
            <p className="text-white/90 text-sm">No element can repeat in any row or column — like Sudoku.</p>
          </div>
          <div className="flex items-start gap-3 bg-white/10 rounded-xl p-3">
            <span className="text-amber-400 font-bold text-lg mt-[-2px]">2</span>
            <p className="text-white/90 text-sm">Each zone on the board requires a specific combination of elements.</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "elements",
    title: "Meet the Elements",
    content: (
      <div className="space-y-4 text-center">
        <p className="text-white/90 text-sm leading-relaxed">
          In the first world, <span className="text-emerald-400 font-semibold">Nature Lab</span>, you work with four base elements:
        </p>
        <div className="grid grid-cols-2 gap-3 max-w-[260px] mx-auto">
          {[
            { el: "Wind", label: "Wind", color: "text-sky-300" },
            { el: "Earth", label: "Earth", color: "text-amber-600" },
            { el: "Fire", label: "Fire", color: "text-orange-400" },
            { el: "Water", label: "Water", color: "text-blue-400" },
          ].map(({ el, label, color }) => (
            <div key={el} className="flex flex-col items-center gap-2 bg-white/10 rounded-xl p-3">
              <ElementIcon element={el} className="w-12 h-12" />
              <span className={`font-bold text-sm ${color}`}>{label}</span>
            </div>
          ))}
        </div>
        <p className="text-white/60 text-xs">
          You drag these from the inventory at the bottom onto the board.
        </p>
      </div>
    ),
  },
  {
    id: "combinations",
    title: "Element Combinations",
    content: (
      <div className="space-y-4 text-center">
        <p className="text-white/90 text-sm leading-relaxed">
          When elements are placed together inside a <span className="text-amber-400 font-semibold">zone</span>, they combine to create new elements!
        </p>
        <div className="space-y-2 max-w-[300px] mx-auto">
          {[
            { result: "Steam", ingredients: ["Fire", "Water"] },
            { result: "Mud", ingredients: ["Earth", "Water"] },
            { result: "Dust", ingredients: ["Wind", "Earth"] },
            { result: "Lava", ingredients: ["Earth", "Fire"] },
            { result: "Ice", ingredients: ["Wind", "Water"] },
            { result: "Lightning", ingredients: ["Wind", "Fire"] },
          ].map(({ result, ingredients }) => (
            <div key={result} className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2">
              <div className="flex items-center gap-1">
                {ingredients.map((ing, i) => (
                  <span key={i} className="flex items-center gap-1">
                    {i > 0 && <span className="text-white/40 text-xs">+</span>}
                    <ElementIcon element={ing} className="w-7 h-7" />
                    <span className="text-white/60 text-[10px]">{ing}</span>
                  </span>
                ))}
              </div>
              <span className="text-white/40 mx-1">=</span>
              <ElementIcon element={result} className="w-7 h-7" />
              <span className="text-white/90 text-sm font-semibold ml-1">{result}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "zones",
    title: "Zones & Recipes",
    content: (
      <div className="space-y-4 text-center">
        <p className="text-white/90 text-sm leading-relaxed">
          The board is divided into <span className="text-amber-400 font-semibold">zones</span> — groups of cells outlined by borders.
        </p>
        <div className="bg-white/10 rounded-xl p-4 max-w-[280px] mx-auto space-y-3">
          <p className="text-white/80 text-sm">
            Each zone has a <span className="text-emerald-400 font-semibold">recipe</span> — the combination it needs you to create.
          </p>
          <p className="text-white/80 text-sm">
            Tap any cell to see the zone's tooltip, showing what combination is required and which ingredients you need.
          </p>
          <div className="flex items-center justify-center gap-2 bg-black/30 rounded-lg p-2">
            <ElementIcon element="Fire" className="w-8 h-8" />
            <span className="text-white/40">+</span>
            <ElementIcon element="Water" className="w-8 h-8" />
            <span className="text-white/40">=</span>
            <ElementIcon element="Steam" className="w-8 h-8" />
            <span className="text-white/90 text-sm font-bold ml-1">Steam</span>
          </div>
        </div>
        <p className="text-white/60 text-xs">
          Place the right elements in the zone's cells to satisfy the recipe.
        </p>
      </div>
    ),
  },
  {
    id: "single-cell",
    title: "Single-Cell Zones",
    content: (
      <div className="space-y-4 text-center">
        <p className="text-white/90 text-sm leading-relaxed">
          Some zones contain only <span className="text-amber-400 font-semibold">a single cell</span>. These are special — they require just one specific element.
        </p>
        <div className="bg-white/10 rounded-xl p-4 max-w-[280px] mx-auto space-y-3">
          <p className="text-white/80 text-sm">
            You can identify single-cell zones by their <span className="text-white font-semibold">black & white ghost icon</span>.
          </p>
          <div className="flex items-center justify-center gap-6">
            <div className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-xl bg-white/5 border-2 border-white/20 flex items-center justify-center" style={{ filter: "grayscale(100%)", opacity: 0.45 }}>
                <ElementIcon element="Fire" className="w-12 h-12" />
              </div>
              <span className="text-white/60 text-xs">Single-cell</span>
              <span className="text-white/40 text-[10px]">(B&W ghost)</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-xl bg-white/5 border-2 border-white/20 flex items-center justify-center" style={{ opacity: 0.7 }}>
                <ElementIcon element="Fire" className="w-12 h-12" />
              </div>
              <span className="text-white/60 text-xs">Multi-cell</span>
              <span className="text-white/40 text-[10px]">(Colored ghost)</span>
            </div>
          </div>
        </div>
        <p className="text-white/60 text-xs">
          This visual difference helps you quickly tell zones apart.
        </p>
      </div>
    ),
  },
  {
    id: "tips",
    title: "Tips & Scoring",
    content: (
      <div className="space-y-4 text-center">
        <p className="text-white/90 text-sm leading-relaxed">
          A few more things to help you succeed:
        </p>
        <div className="space-y-3 text-left mx-auto max-w-[280px]">
          <div className="flex items-start gap-3 bg-white/10 rounded-xl p-3">
            <span className="text-yellow-400 text-lg">⭐</span>
            <p className="text-white/80 text-sm">Complete levels faster for more stars (up to 3 per level).</p>
          </div>
          <div className="flex items-start gap-3 bg-white/10 rounded-xl p-3">
            <span className="text-emerald-400 text-lg">💡</span>
            <p className="text-white/80 text-sm">Use hints when stuck — they reveal the correct element for a cell.</p>
          </div>
          <div className="flex items-start gap-3 bg-white/10 rounded-xl p-3">
            <span className="text-amber-400 text-lg">🪙</span>
            <p className="text-white/80 text-sm">Earn coins by completing levels. Spend them on extra hints.</p>
          </div>
          <div className="flex items-start gap-3 bg-white/10 rounded-xl p-3">
            <span className="text-[#3aa7ff] text-lg">🔵</span>
            <p className="text-white/80 text-sm">Hinted cells have a blue border — they're locked in and always correct.</p>
          </div>
          <div className="flex items-start gap-3 bg-white/10 rounded-xl p-3">
            <span className="text-red-400 text-lg">🔴</span>
            <p className="text-white/80 text-sm">Red highlights mean a conflict — no duplicates allowed in any row or column.</p>
          </div>
        </div>
      </div>
    ),
  },
];

const TOTAL_STEPS = SLIDES.length + 1;

type TipStep = {
  id: string;
  title: string;
  text: string;
  action: string;
  position: "above-inventory" | "above-board" | "below-board" | "below-board-arrow-up" | "over-board-top" | "over-board-topleft" | "over-board" | "none";
};

const PRACTICE_TIPS: TipStep[] = [
  {
    id: "drag-element",
    title: "Drag an Element",
    text: "Drag any element from the inventory onto a cell on the board.",
    action: "Drag an element to a cell",
    position: "above-inventory",
  },
  {
    id: "tap-cell",
    title: "Check a Zone",
    text: "Tap any cell to see which combination its zone requires.",
    action: "Tap a cell on the board",
    position: "above-board",
  },
  {
    id: "read-tooltip",
    title: "Zone Tooltip",
    text: "The tooltip shows the recipe and ingredients. Tap another cell to compare.",
    action: "Tap a different cell",
    position: "below-board",
  },
  {
    id: "single-cell",
    title: "Single-Cell Zone",
    text: "See the ghost icon at the top-left? Drag Fire there — it needs exactly that element!",
    action: "Drag Fire to the top-left cell",
    position: "over-board-topleft",
  },
  {
    id: "multi-cell",
    title: "Multi-Cell Zones",
    text: "Colored ghost icons show multi-cell zones. Drag an element into one now.",
    action: "Place an element in a multi-cell zone",
    position: "over-board",
  },
  {
    id: "conflicts",
    title: "Watch for Conflicts!",
    text: "Same element twice in a row or column? Those cells turn red! Tap anywhere to clear and continue.",
    action: "Look at the red cells, then tap anywhere",
    position: "below-board-arrow-up",
  },
  {
    id: "go",
    title: "You're Ready!",
    text: "The timer is running — finish faster for more stars! Complete the puzzle on your own.",
    action: "",
    position: "over-board-top",
  },
];

function BouncingArrow({ direction, className, align, color }: { direction: "up" | "down" | "down-left"; className?: string; align?: "left" | "center"; color?: string }) {
  const bounce = direction === "down" || direction === "down-left" ? [0, 8, 0] : [0, -8, 0];
  const c = color || "#fbbf24";
  return (
    <motion.div
      animate={{ y: bounce }}
      transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
      className={`flex ${align === "left" ? "justify-start pl-6" : "justify-center"} ${className || ""}`}
    >
      <svg width="28" height="34" viewBox="0 0 28 34" fill="none">
        {direction === "down" || direction === "down-left" ? (
          <>
            <path d="M14 2L14 26" stroke={c} strokeWidth="3" strokeLinecap="round" />
            <path d="M5 20L14 29L23 20" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <>
            <path d="M14 32L14 8" stroke={c} strokeWidth="3" strokeLinecap="round" />
            <path d="M5 14L14 5L23 14" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
    </motion.div>
  );
}

function FloatingTipCard({ tip, tipIndex, total }: { tip: TipStep; tipIndex: number; total: number }) {
  return (
    <motion.div
      key={tip.id}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="pointer-events-none z-40"
    >
      <div className="bg-[hsl(222,25%,14%)]/95 backdrop-blur-sm border border-amber-500/40 rounded-xl px-3 py-1 shadow-2xl max-w-[260px]">
        <h4 className="text-amber-400 font-bold text-xs mb-0.5">{tip.title}</h4>
        <p className="text-white/80 text-[11px] leading-snug">{tip.text}</p>
        {tip.action && (
          <div className="flex items-center gap-1.5 mt-1.5 pt-1.5 border-t border-white/10">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0"
            />
            <span className="text-amber-400/80 text-[10px] font-medium italic">{tip.action}</span>
          </div>
        )}
        <div className="mt-1">
          <span className="text-white/30 text-[9px]">{tipIndex + 1} / {total}</span>
        </div>
      </div>
    </motion.div>
  );
}

function PracticeLevel({ onComplete }: { onComplete: () => void }) {
  const { initGame, status, elapsedTime, level, hintedCells, board, conflicts, placeElement, setActiveElement, removeElement, selectedZone, setSelectedZone } = useGameStore();
  const { toast } = useToast();
  const [activeDragElement, setActiveDragElement] = useState<string | null>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [tipsComplete, setTipsComplete] = useState(false);
  const [placedCount, setPlacedCount] = useState(0);
  const [tappedCells, setTappedCells] = useState(0);
  const [topleftPlaced, setTopleftPlaced] = useState(false);
  const [multizonePlaced, setMultizonePlaced] = useState(false);
  const [conflictDemoShown, setConflictDemoShown] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 3 } })
  );

  useEffect(() => {
    initGame(TUTORIAL_LEVEL);
  }, []);

  useEffect(() => {
    if (tipIndex === 5 && !conflictDemoShown) {
      setConflictDemoShown(true);
      const store = useGameStore.getState();
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (store.board[r][c]) {
            removeElement(r, c);
          }
        }
      }
      setTimeout(() => {
        setActiveElement("Fire");
        placeElement(0, 0);
        setActiveElement("Fire");
        placeElement(0, 1);
        setActiveElement(null);
      }, 100);
    }
  }, [tipIndex, conflictDemoShown]);

  useEffect(() => {
    if (tipsComplete) return;
    const tip = PRACTICE_TIPS[tipIndex];
    if (!tip) return;

    let shouldAdvance = false;

    switch (tip.id) {
      case "drag-element":
        if (hasDragged) shouldAdvance = true;
        break;
      case "tap-cell":
        if (tappedCells >= 1) shouldAdvance = true;
        break;
      case "read-tooltip":
        if (tappedCells >= 2) shouldAdvance = true;
        break;
      case "single-cell":
        if (topleftPlaced) shouldAdvance = true;
        break;
      case "multi-cell":
        if (multizonePlaced) shouldAdvance = true;
        break;
      case "conflicts":
        break;
      case "go":
        shouldAdvance = false;
        break;
    }

    if (shouldAdvance) {
      if (tipIndex < PRACTICE_TIPS.length - 1) {
        setTipIndex(tipIndex + 1);
      } else {
        setTipsComplete(true);
      }
    }
  }, [placedCount, tappedCells, topleftPlaced, multizonePlaced, hasDragged, tipIndex, tipsComplete]);

  useEffect(() => {
    if (tipIndex === PRACTICE_TIPS.length - 1 && !tipsComplete) {
      const timer = setTimeout(() => setTipsComplete(true), 4000);
      return () => clearTimeout(timer);
    }
  }, [tipIndex, tipsComplete]);

  const currentTip = !tipsComplete ? PRACTICE_TIPS[tipIndex] : null;

  const handleCellTapped = () => {
    setTappedCells(prev => prev + 1);
  };

  const handleConflictDismiss = () => {
    if (tipIndex === 5 && conflictDemoShown) {
      removeElement(0, 0);
      removeElement(0, 1);
      if (tipIndex < PRACTICE_TIPS.length - 1) {
        setTipIndex(tipIndex + 1);
      } else {
        setTipsComplete(true);
      }
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragElement(event.active.data.current?.element || null);
    if (!hasDragged) setHasDragged(true);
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
      }
      return;
    }

    const row = over.data.current?.row;
    const col = over.data.current?.col;

    if (element && row !== undefined && col !== undefined) {
      if (hintedCells[`${row},${col}`]) {
        toast({ title: "Cell is locked", description: "This is a hint and cannot be changed.", variant: "destructive", duration: 2000 });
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

      setPlacedCount(prev => prev + 1);
      if (row === 0 && col === 0 && element === "Fire") {
        setTopleftPlaced(true);
      }
      const singleCellZoneIds = TUTORIAL_LEVEL.zones.filter(z => z.cells.length === 1).map(z => z.id);
      const droppedZone = TUTORIAL_LEVEL.zones.find(z => z.cells.some(c => c.row === row && c.col === col));
      if (droppedZone && !singleCellZoneIds.includes(droppedZone.id) && droppedZone.cells.length > 1) {
        setMultizonePlaced(true);
      }
    }
  };

  const handleRetry = () => {
    initGame(TUTORIAL_LEVEL);
    setTipIndex(0);
    setTipsComplete(false);
    setPlacedCount(0);
    setTappedCells(0);
    setTopleftPlaced(false);
    setMultizonePlaced(false);
    setConflictDemoShown(false);
    setHasDragged(false);
  };

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} collisionDetection={pointerWithin}>
      <div
        className="flex flex-col items-center w-full relative"
        onClick={(e) => {
          handleCellTapped();
          if (tipIndex === 5 && conflictDemoShown) {
            e.stopPropagation();
            handleConflictDismiss();
          }
        }}
      >
        <div style={{ marginTop: '-5px' }} className="relative w-full flex flex-col items-center">
          {currentTip?.position === "over-board-top" && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 flex flex-col items-center z-40">
              <BouncingArrow direction="up" />
              <FloatingTipCard tip={currentTip} tipIndex={tipIndex} total={PRACTICE_TIPS.length} />
            </div>
          )}
          <TopBar />
        </div>

        <div className="relative flex flex-col items-center w-full max-w-lg" style={{ marginTop: '-10px' }}>
          {currentTip?.position === "above-board" && (
            <div className="absolute left-1/2 -translate-x-1/2 z-40 flex flex-col items-center" style={{ top: '-70px' }}>
              <FloatingTipCard tip={currentTip} tipIndex={tipIndex} total={PRACTICE_TIPS.length} />
              <BouncingArrow direction="down" className="mt-0.5" />
            </div>
          )}
          {currentTip?.position === "over-board-topleft" && (
            <div className="absolute top-0 left-0 z-40 flex flex-col items-start" style={{ transform: 'translate(29px, -135px)' }}>
              <FloatingTipCard tip={currentTip} tipIndex={tipIndex} total={PRACTICE_TIPS.length} />
              <BouncingArrow direction="down" align="left" className="mt-0.5" />
            </div>
          )}

          {currentTip?.position === "over-board" && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <FloatingTipCard tip={currentTip} tipIndex={tipIndex} total={PRACTICE_TIPS.length} />
            </div>
          )}

          <Board />

          {currentTip?.position === "below-board" && (
            <div className="absolute left-1/2 -translate-x-1/2 z-40 flex flex-col items-center" style={{ bottom: '170px' }}>
              <FloatingTipCard tip={currentTip} tipIndex={tipIndex} total={PRACTICE_TIPS.length} />
              <BouncingArrow direction="down" className="mt-0.5" color="#ef4444" />
            </div>
          )}

          {currentTip?.position === "below-board-arrow-up" && (
            <div className="absolute left-1/2 -translate-x-1/2 z-40 flex flex-col items-center" style={{ bottom: '80px' }}>
              <BouncingArrow direction="up" />
              <FloatingTipCard tip={currentTip} tipIndex={tipIndex} total={PRACTICE_TIPS.length} />
            </div>
          )}

          <div className="w-full flex items-center justify-center relative" style={{ height: '40px', paddingTop: '5px' }}>
            <ZoneTooltip zone={selectedZone} onClose={() => setSelectedZone(null)} />
          </div>

          {currentTip?.position === "above-inventory" && (
            <div className="absolute left-1/2 -translate-x-1/2 z-40 flex flex-col items-center" style={{ bottom: '55px' }}>
              <FloatingTipCard tip={currentTip} tipIndex={tipIndex} total={PRACTICE_TIPS.length} />
              <BouncingArrow direction="down" className="mt-0.5" />
            </div>
          )}

          <div className="relative" style={{ marginTop: '5px' }}>
            <Inventory />
          </div>
        </div>

        <AnimatePresence>
          {status === 'won' && level && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-[hsl(222,25%,12%)] border border-white/15 p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-sm w-full mx-4"
              >
                <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mb-6">
                  <Award className="w-10 h-10" />
                </div>
                <h2 className="text-3xl font-bold text-white mb-2" data-testid="text-tutorial-win">Tutorial Complete!</h2>
                <p className="text-white/60 mb-4 text-sm">
                  Great job! You've mastered the basics.
                </p>
                <div className="flex gap-2 mb-6">
                  {[1, 2, 3].map(star => {
                    const active =
                      (star === 1) ||
                      (star === 2 && elapsedTime <= level.starThresholds.two) ||
                      (star === 3 && elapsedTime <= level.starThresholds.three);
                    return (
                      <motion.div key={star} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: star * 0.15, type: 'spring' }}>
                        <Star className={`w-10 h-10 ${active ? 'fill-amber-400 text-amber-400' : 'fill-white/10 text-white/10'}`} />
                      </motion.div>
                    );
                  })}
                </div>
                <div className="flex gap-4 w-full">
                  <Button variant="outline" className="flex-1 border-white/20 text-white hover:bg-white/10" onClick={handleRetry} data-testid="button-tutorial-retry">
                    Try Again
                  </Button>
                  <Button className="flex-1 bg-amber-500 hover:bg-amber-600 text-white" onClick={onComplete} data-testid="button-tutorial-done">
                    Done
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

export default function Tutorial() {
  const [step, setStep] = useState(0);
  const [, setLocation] = useLocation();
  const [showPracticeToast, setShowPracticeToast] = useState(false);
  const isSlide = step < SLIDES.length;
  const isPractice = step === SLIDES.length;

  const handlePracticeClick = () => {
    if (isPractice) return;
    setShowPracticeToast(true);
    setTimeout(() => setShowPracticeToast(false), 2500);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col p-6 relative overflow-hidden">
      <div className="flex items-center justify-between mb-4 relative z-10">
        <button
          onClick={() => {
            if (isPractice) {
              setStep(SLIDES.length - 1);
            } else {
              setLocation("/");
            }
          }}
          className="p-2 text-white/60 hover:text-white transition-colors rounded-full hover:bg-white/10"
          data-testid="button-tutorial-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" data-testid="text-tutorial-title">
          {isPractice ? "Practice Level" : "Tutorial"}
        </h1>
        <button
          onClick={() => setLocation("/")}
          className="px-4 py-1.5 text-white hover:text-white text-base font-semibold transition-colors rounded-full hover:bg-white/10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
          data-testid="button-tutorial-close"
        >
          Skip
        </button>
      </div>

      {isSlide && (
        <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md mx-auto relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={SLIDES[step].id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <h2 className="text-xl font-extrabold text-white text-center mb-5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                {SLIDES[step].title}
              </h2>
              {SLIDES[step].content}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center gap-2 mt-8">
            {Array.from({ length: TOTAL_STEPS }, (_, i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === step ? "bg-amber-400 w-6" : "bg-white/30 w-2"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3 mt-6 w-full max-w-[320px]">
            {step > 0 && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setStep(step - 1)}
                className="flex-1 py-3 rounded-xl bg-white/10 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-white/20 transition-colors"
                data-testid="button-tutorial-prev"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </motion.button>
            )}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setStep(step + 1)}
              className="flex-1 py-3 rounded-xl bg-white/10 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-white/20 transition-colors"
              data-testid="button-tutorial-next"
            >
              {step === SLIDES.length - 1 ? "Start Practice" : "Next"}
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handlePracticeClick}
            className="mt-4 py-2.5 px-6 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 font-bold text-sm flex items-center justify-center gap-2 hover:bg-amber-500/30 transition-colors"
            data-testid="button-lets-practice"
          >
            <Gamepad2 className="w-4 h-4" />
            Let's Practice!
          </motion.button>
        </div>
      )}

      {isPractice && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 flex flex-col items-center w-full max-w-lg mx-auto relative z-10"
        >
          <p className="text-white/70 text-xs text-center mb-3">
            Try solving this level using everything you've learned!
          </p>
          <PracticeLevel onComplete={() => setLocation("/")} />
        </motion.div>
      )}

      <AnimatePresence>
        {showPracticeToast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-[hsl(222,25%,12%)] border border-amber-500/30 rounded-2xl px-5 py-3 shadow-2xl max-w-[300px] text-center"
          >
            <p className="text-white text-sm font-medium">
              Finish the slides first! The practice level is on the last page.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
