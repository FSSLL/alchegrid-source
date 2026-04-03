import { useGameStore } from "../../store/gameStore";
import { ZoneBorders } from "./ZoneBorders";
import { DroppableCell } from "./DroppableCell";
import gridBg4x4 from "@assets/4x4_grid_1772147269726.png";
import gridBg5x5 from "@assets/5x5_grid_1775164818218.png";
import gridBg6x6 from "@assets/6x6_grid_1775164822535.png";
import gridBg7x7 from "@assets/7x7_grid_1775164830287.png";
import gridBg8x8 from "@assets/8x8_grid_1775164830288.png";
import gridBg9x9 from "@assets/9x9_grid_1775164830288.png";
import gridBg10x10 from "@assets/10x10_1775164830288.png";
import { Zone } from "../../lib/types";

function ZoneHighlight({ zone, cellSize, gap, gridSize, rowOffsets, colOffsets }: {
  zone: Zone;
  cellSize: number;
  gap: number;
  gridSize: number;
  rowOffsets: Record<number, number>;
  colOffsets: Record<number, number>;
}) {
  const step = cellSize + gap;
  const totalSize = gridSize * cellSize + (gridSize - 1) * gap;
  const pad = 10;
  const inset = 3;

  const cellSet = new Set(zone.cells.map(c => `${c.row},${c.col}`));

  const getCellPos = (row: number, col: number) => ({
    x: col * step + (colOffsets[col] || 0),
    y: row * step + (rowOffsets[row] || 0),
  });

  type Seg = { x1: number; y1: number; x2: number; y2: number };
  const segments: Seg[] = [];

  for (const cell of zone.cells) {
    const { row, col } = cell;
    const { x: cx, y: cy } = getCellPos(row, col);

    const hasTop = cellSet.has(`${row - 1},${col}`);
    const hasBottom = cellSet.has(`${row + 1},${col}`);
    const hasLeft = cellSet.has(`${row},${col - 1}`);
    const hasRight = cellSet.has(`${row},${col + 1}`);

    if (!hasTop) {
      let x1: number, x2: number;
      if (hasLeft) {
        const nb = getCellPos(row, col - 1);
        x1 = (nb.x + cellSize + cx) / 2;
      } else {
        x1 = cx + inset;
      }
      if (hasRight) {
        const nb = getCellPos(row, col + 1);
        x2 = (cx + cellSize + nb.x) / 2;
      } else {
        x2 = cx + cellSize - inset;
      }
      segments.push({ x1, y1: cy + inset, x2, y2: cy + inset });
    }
    if (!hasBottom) {
      let x1: number, x2: number;
      if (hasLeft) {
        const nb = getCellPos(row, col - 1);
        x1 = (nb.x + cellSize + cx) / 2;
      } else {
        x1 = cx + inset;
      }
      if (hasRight) {
        const nb = getCellPos(row, col + 1);
        x2 = (cx + cellSize + nb.x) / 2;
      } else {
        x2 = cx + cellSize - inset;
      }
      segments.push({ x1, y1: cy + cellSize - inset, x2, y2: cy + cellSize - inset });
    }
    if (!hasLeft) {
      let y1: number, y2: number;
      if (hasTop) {
        const nb = getCellPos(row - 1, col);
        y1 = (nb.y + cellSize + cy) / 2;
      } else {
        y1 = cy + inset;
      }
      if (hasBottom) {
        const nb = getCellPos(row + 1, col);
        y2 = (cy + cellSize + nb.y) / 2;
      } else {
        y2 = cy + cellSize - inset;
      }
      segments.push({ x1: cx + inset, y1, x2: cx + inset, y2 });
    }
    if (!hasRight) {
      let y1: number, y2: number;
      if (hasTop) {
        const nb = getCellPos(row - 1, col);
        y1 = (nb.y + cellSize + cy) / 2;
      } else {
        y1 = cy + inset;
      }
      if (hasBottom) {
        const nb = getCellPos(row + 1, col);
        y2 = (cy + cellSize + nb.y) / 2;
      } else {
        y2 = cy + cellSize - inset;
      }
      segments.push({ x1: cx + cellSize - inset, y1, x2: cx + cellSize - inset, y2 });
    }
  }

  const pathD = segments.map(s => `M${s.x1},${s.y1} L${s.x2},${s.y2}`).join(' ');

  return (
    <svg
      className="absolute pointer-events-none z-20"
      style={{ left: -pad, top: -pad, width: totalSize + pad * 2, height: totalSize + pad * 2 }}
      viewBox={`${-pad} ${-pad} ${totalSize + pad * 2} ${totalSize + pad * 2}`}
    >
      <defs>
        <filter id="selection-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="blur1" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#selection-glow)">
        <path
          d={pathD}
          fill="none"
          stroke="#ff5500"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="1"
        />
      </g>
    </svg>
  );
}

export function Board() {
  const { 
    level, 
    board, 
    hintedCells, 
    conflicts, 
    activeElement,
    hintMode,
    revealHint,
    status,
    selectedZone,
    setSelectedZone,
    setActiveElement
  } = useGameStore();
  if (!level) return null;

  const gap = level.size <= 4 ? 10 : level.size <= 5 ? 6 : 4;
  const cellSize = level.size <= 4 ? 80 : level.size <= 5 ? 52 : level.size <= 6 ? 44 : level.size <= 7 ? 38 : level.size <= 8 ? 34 : level.size <= 9 ? 30 : level.size <= 10 ? 27 : 24;

  const handleCellClick = (r: number, c: number) => {
    if (status !== 'playing') return;

    if (hintMode) {
      revealHint(r, c);
      return;
    }

    if (activeElement) {
      setActiveElement(null);
    }

    const zone = level.zones.find(z => z.cells.some(cell => cell.row === r && cell.col === c));
    if (zone) {
      setSelectedZone(zone);
    }
  };

  const isConflict = (r: number, c: number) => {
    return conflicts.some(coord => coord.row === r && coord.col === c);
  };

  const gridW = level.size * cellSize + (level.size - 1) * gap;
  const gridH = gridW;

  const gridBgMap: Record<number, string> = {
    4: gridBg4x4,
    5: gridBg5x5,
    6: gridBg6x6,
    7: gridBg7x7,
    8: gridBg8x8,
    9: gridBg9x9,
    10: gridBg10x10,
    11: gridBg10x10,
  };
  const gridBgSrc = gridBgMap[level.size];
  const hasGridBg = !!gridBgSrc;

  return (
    <div className="relative mx-auto" style={{ width: gridW, height: gridH }}>
      {hasGridBg && gridBgSrc && (
        <img
          src={gridBgSrc}
          alt=""
          className="absolute inset-0 w-full h-full rounded-xl pointer-events-none select-none"
          style={{ top: '-2.5px', height: 'calc(100% + 1.8px)' }}
          draggable={false}
        />
      )}

      <ZoneBorders level={level} cellSize={cellSize} gap={gap} rowYOffsets={level.size === 4 ? { 2: -4, 3: -8 } : level.size === 5 ? { 2: -3, 3: -5, 4: -5 } : {}} colXOffsets={level.size === 4 ? { 2: 3, 3: -2 } : {}} />

      {selectedZone && (
        <ZoneHighlight
          zone={selectedZone}
          cellSize={cellSize}
          gap={gap}
          gridSize={level.size}
          rowOffsets={level.size === 4 ? { 2: -4, 3: -6 } : level.size === 5 ? { 2: -3, 3: -5, 4: -5 } : {}}
          colOffsets={level.size === 4 ? { 0: 2, 1: 2, 3: -1 } : {}}
        />
      )}
      
      <div 
        className="absolute inset-0 grid" 
        style={{ 
          gridTemplateColumns: `repeat(${level.size}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${level.size}, ${cellSize}px)`,
          gap: `${gap}px`,
          left: '0px',
        }}
      >
        {board.map((row, r) => 
          row.map((el, c) => {
            const rowOffsets: Record<number, number> = level.size === 4 ? { 2: -4, 3: -6 } : level.size === 5 ? { 2: -3, 3: -5, 4: -5 } : {};
            const colOffsets: Record<number, number> = level.size === 4 ? { 0: 2, 1: 2, 3: -1 } : {};
            return (
              <DroppableCell
                key={`${r}-${c}`}
                row={r}
                col={c}
                element={el}
                isHint={!!hintedCells[`${r},${c}`]}
                hasConflict={!hintedCells[`${r},${c}`] && isConflict(r, c)}
                isInSelectedZone={selectedZone?.cells.some(cell => cell.row === r && cell.col === c) || false}
                hintMode={hintMode}
                status={status}
                onClick={() => handleCellClick(r, c)}
                zoneTarget={level.zones.find(z => z.cells.some(cell => cell.row === r && cell.col === c))?.recipeName ?? undefined}
                zoneCellCount={level.zones.find(z => z.cells.some(cell => cell.row === r && cell.col === c))?.cells.length}
                useThemeBg={hasGridBg}
                offsetY={rowOffsets[r] || 0}
                offsetX={colOffsets[c] || 0}
              />
            );
          })
        )}
      </div>
      
    </div>
  );
}
