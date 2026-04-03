import { useDroppable, useDraggable } from "@dnd-kit/core";
import { ElementID } from "../../lib/types";
import { ElementIcon } from "./ElementIcon";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  row: number;
  col: number;
  element: ElementID | null;
  isHint: boolean;
  hasConflict: boolean;
  isInSelectedZone: boolean;
  hintMode: boolean;
  status: string;
  onClick: () => void;
  zoneTarget?: ElementID;
  zoneCellCount?: number;
  useThemeBg?: boolean;
  offsetY?: number;
  offsetX?: number;
}

export function DroppableCell({ 
  row, col, element, isHint, hasConflict, isInSelectedZone, hintMode, status, onClick, zoneTarget, zoneCellCount, useThemeBg, offsetY, offsetX 
}: Props) {
  const { isOver, setNodeRef: setDroppableRef } = useDroppable({
    id: `cell-${row}-${col}`,
    data: {
      row,
      col
    }
  });

  const { 
    attributes, 
    listeners, 
    setNodeRef: setDraggableRef, 
    isDragging 
  } = useDraggable({
    id: `cell-drag-${row}-${col}`,
    data: {
      type: 'cell-element',
      element,
      row,
      col
    },
    disabled: !element || isHint || status !== 'playing' || hintMode
  });

  const setCombinedRef = (node: HTMLDivElement | null) => {
    setDroppableRef(node);
    setDraggableRef(node);
  };

  return (
    <motion.div
      ref={setCombinedRef}
      {...listeners}
      {...attributes}
      className={`
        relative rounded-xl flex items-center justify-center cursor-pointer transition-colors duration-200 touch-none
        ${isHint ? 'bg-transparent border-2 border-[#3aa7ff]' : 
          hasConflict ? 'bg-transparent ring-[7px] ring-inset ring-[#ee0000] shadow-[inset_0_0_10px_rgba(238,0,0,0.5)] border-0' : 
          useThemeBg ? 'bg-transparent border-2 border-transparent hover:border-white/30' :
          'bg-white dark:bg-slate-800 border-2 border-transparent hover:border-slate-200 dark:hover:border-slate-600'}
        ${hintMode ? 'hover:ring-4 hover:ring-primary/40' : ''}
        ${isInSelectedZone ? '' : ''}
        ${isOver ? 'bg-primary/20 ring-4 ring-primary/40' : ''}
        ${isDragging ? 'opacity-30' : ''}
        ${useThemeBg ? '' : 'cell-shadow'}
      `}
      style={(offsetY || offsetX) ? { position: 'relative', top: offsetY ? `${offsetY}px` : undefined, left: offsetX ? `${offsetX}px` : undefined } : undefined}
      whileHover={status === 'playing' && !isHint ? { scale: 0.96 } : {}}
      whileTap={status === 'playing' && !isHint ? { scale: 0.9 } : {}}
      onClick={onClick}
    >
      {!element && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{
            opacity: zoneCellCount === 1 ? 0.45 : 0.70,
            filter: zoneCellCount === 1 ? 'grayscale(100%)' : 'none',
          }}
        >
          {zoneTarget && (
            <ElementIcon element={zoneTarget} className="w-[105%] h-[105%]" />
          )}
        </div>
      )}
      <AnimatePresence mode="popLayout">
        {element && (
          <motion.div
            key={element}
            initial={{ scale: 0, opacity: 0, rotate: -45 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0, rotate: 45 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="w-full h-full flex items-center justify-center"
          >
            <ElementIcon element={element} className="w-[120%] h-[120%]" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
