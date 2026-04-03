import { useGameStore } from "../../store/gameStore";
import { DraggableElement } from "./DraggableElement";

export function Inventory() {
  const { level, activeElement, setActiveElement, getInventoryCounts, status } = useGameStore();

  if (!level) return null;

  const counts = getInventoryCounts();

  const gridSize = level.size;
  const itemSize = gridSize <= 4 ? 80 : gridSize <= 5 ? 52 : gridSize <= 6 ? 44 : 38;
  const gapClass = gridSize <= 4 ? 'gap-4' : gridSize <= 5 ? 'gap-3' : 'gap-2';
  const padClass = gridSize <= 5 ? 'p-4' : 'p-2.5';

  return (
    <div className={`flex items-center justify-center ${padClass} bg-white/50 dark:bg-slate-900/50 backdrop-blur-md rounded-2xl game-shadow border border-slate-200/50 dark:border-slate-700/50 ${gapClass}`}>
      {level.elements.map(el => {
        const count = counts[el] || 0;
        const isActive = activeElement === el;
        const isEmpty = count === 0;

        return (
          <DraggableElement
            key={el}
            element={el}
            count={count}
            isActive={isActive}
            isEmpty={isEmpty}
            disabled={status !== 'playing'}
            onSelect={() => setActiveElement(isActive ? null : el)}
            size={itemSize}
          />
        );
      })}
    </div>
  );
}
