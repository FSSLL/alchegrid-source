import { useDraggable } from "@dnd-kit/core";
import { ElementIcon } from "./ElementIcon";
import { ElementID } from "../../lib/types";

interface Props {
  element: ElementID;
  count: number;
  isActive: boolean;
  isEmpty: boolean;
  disabled: boolean;
  onSelect?: () => void;
  size?: number;
}

export function DraggableElement({ element, count, isActive, isEmpty, disabled, onSelect, size = 64 }: Props) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `inventory-${element}`,
    data: {
      type: 'element',
      element
    },
    disabled: disabled || isEmpty
  });

  return (
    <div className="relative flex flex-col items-center" style={{ width: size }}>
      {isActive && (
        <span
          className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold rounded-md px-1.5 py-0.5 whitespace-nowrap pointer-events-none z-20 capitalize"
          style={{ fontSize: Math.max(8, size * 0.16) }}
        >
          {element}
        </span>
      )}
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        onClick={() => { if (onSelect) onSelect(); }}
        style={{ width: size, height: size }}
        className={`
          relative rounded-xl flex items-center justify-center transition-all duration-300 touch-none cursor-grab active:cursor-grabbing overflow-hidden
          ${isActive ? 'bg-slate-100 dark:bg-slate-800 ring-2 ring-primary scale-110 shadow-md' : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 cell-shadow hover:cell-shadow-hover'}
          ${isEmpty && !isActive ? 'opacity-40 grayscale' : 'opacity-100'}
          ${disabled ? 'pointer-events-none opacity-50' : ''}
          ${isDragging ? 'opacity-30' : ''}
        `}
      >
        <ElementIcon element={element} className="w-full h-full scale-110" />
        <span style={{ width: size < 50 ? 12 : 14, height: size < 50 ? 12 : 14, fontSize: size < 50 ? 7 : 8 }} className={`
          absolute bottom-1 left-1 rounded-full flex items-center justify-center font-bold font-mono shadow-md z-10
          ${isEmpty ? 'bg-slate-300 text-slate-500 dark:bg-slate-700 dark:text-slate-400' : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'}
        `}>
          {count}
        </span>
      </div>
    </div>
  );
}
