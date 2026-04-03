import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ElementIcon } from "./ElementIcon";
import { Zone } from "../../lib/types";
import { useDraggable } from "@dnd-kit/core";

const STORAGE_KEY = "alchegrid-tooltip-pos";

function getSavedPosition(): { x: number; y: number } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.x === "number" && typeof parsed.y === "number") {
        return parsed;
      }
    }
  } catch {}
  return null;
}

function savePosition(x: number, y: number) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ x, y }));
}

function clampPosition(x: number, y: number, el: HTMLElement | null): { x: number; y: number } {
  if (!el) return { x, y };
  const rect = el.getBoundingClientRect();
  const maxX = window.innerWidth - rect.width - 8;
  const maxY = window.innerHeight - rect.height - 8;
  return {
    x: Math.max(8, Math.min(x, maxX)),
    y: Math.max(8, Math.min(y, maxY)),
  };
}

interface DraggableIngredientProps {
  element: string;
}

function DraggableIngredient({ element }: DraggableIngredientProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `tooltip-${element}`,
    data: {
      type: 'element',
      element
    }
  });

  return (
    <div 
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-1.5 py-1 rounded-lg border border-slate-100 dark:border-slate-700/50 cursor-grab active:cursor-grabbing touch-none ${isDragging ? 'opacity-30' : ''}`}
    >
      <ElementIcon element={element as any} className="w-8 h-8" />
    </div>
  );
}

interface Props {
  zone: Zone | null;
  onClose: () => void;
}

export function ZoneTooltip({ zone, onClose }: Props) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [position, setPosition] = useState<{ x: number; y: number } | null>(() => getSavedPosition());
  const [hasCustomPosition, setHasCustomPosition] = useState(() => getSavedPosition() !== null);

  useEffect(() => {
    if (hasCustomPosition && position && tooltipRef.current) {
      const clamped = clampPosition(position.x, position.y, tooltipRef.current);
      if (clamped.x !== position.x || clamped.y !== position.y) {
        setPosition(clamped);
        savePosition(clamped.x, clamped.y);
      }
    }
  }, [zone]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('[data-no-drag]')) return;

    const el = tooltipRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
    };

    el.setPointerCapture(e.pointerId);
    setIsDragging(true);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragState.current) return;

    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    const newX = dragState.current.origX + dx;
    const newY = dragState.current.origY + dy;

    const clamped = clampPosition(newX, newY, tooltipRef.current);
    setPosition(clamped);
    setHasCustomPosition(true);
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!dragState.current) return;

    const el = tooltipRef.current;
    if (el) {
      try { el.releasePointerCapture(e.pointerId); } catch {}
    }

    if (position) {
      savePosition(position.x, position.y);
    }

    dragState.current = null;
    setIsDragging(false);
  }, [position]);

  const handleReset = useCallback(() => {
    setPosition(null);
    setHasCustomPosition(false);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  if (!zone) {
    if (hasCustomPosition) {
      return (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={handleReset}
          className="z-[100] px-2.5 py-1 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 transition-colors"
          data-testid="button-reset-tooltip-empty"
        >
          Reset tooltip ↩
        </motion.button>
      );
    }
    return null;
  }

  const tooltipContent = (
    <div
      ref={tooltipRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={`bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm rounded-xl shadow-lg border border-slate-100 dark:border-slate-800 game-shadow select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={{
        padding: '0px 6px',
        marginTop: '-10px',
        marginBottom: '-10px',
        touchAction: 'none',
      }}
      data-testid="zone-tooltip"
    >
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-2 shrink-0 pointer-events-none">
          {zone.recipeName && <ElementIcon element={zone.recipeName} className="w-8 h-8" />}
          <span className="font-bold text-base leading-none text-slate-600 dark:text-slate-400">
            {zone.recipeName ?? zone.ingredients.join(" + ")}:
          </span>
        </div>
        
        <div className="flex items-center gap-2" data-no-drag>
          {[...zone.ingredients].sort().map((ing, i) => (
            <DraggableIngredient key={`${ing}-${i}`} element={ing} />
          ))}
        </div>

        <button 
          onClick={onClose}
          className="ml-1.5 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
          data-no-drag
          data-testid="button-close-tooltip"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );

  if (hasCustomPosition && position) {
    return (
      <>
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={handleReset}
          className="z-[100] px-2.5 py-1 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 transition-colors"
          data-testid="button-reset-tooltip"
        >
          Reset tooltip
        </motion.button>
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed z-[100] w-fit"
            style={{ left: position.x, top: position.y }}
          >
            {tooltipContent}
          </motion.div>
        </AnimatePresence>
      </>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        className="z-[100] w-fit min-w-[80px]"
      >
        {tooltipContent}
      </motion.div>
    </AnimatePresence>
  );
}
