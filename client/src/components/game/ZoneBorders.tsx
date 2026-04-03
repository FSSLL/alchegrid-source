import { Level } from "../../lib/types";

interface Props {
  level: Level;
  cellSize: number;
  gap: number;
  rowYOffsets?: Record<number, number>;
  colXOffsets?: Record<number, number>;
}

export function ZoneBorders({ level, cellSize, gap, rowYOffsets = {}, colXOffsets = {} }: Props) {
  const { size, zones } = level;
  const totalSize = size * cellSize + (size - 1) * gap;

  const getZoneId = (row: number, col: number): string | null => {
    for (const zone of zones) {
      if (zone.cells.some(cell => cell.row === row && cell.col === col)) {
        return zone.id;
      }
    }
    return null;
  };

  const step = cellSize + gap;
  const ext = gap / 2;

  type Seg = { x1: number; y1: number; x2: number; y2: number };
  const segments: Seg[] = [];

  const hasVertBorder = (r: number, c: number) =>
    c > 0 && c < size && getZoneId(r, c - 1) !== getZoneId(r, c);

  const hasHorzBorder = (r: number, c: number) =>
    r > 0 && r < size && getZoneId(r - 1, c) !== getZoneId(r, c);

  for (let r = 0; r < size; r++) {
    for (let c = 1; c < size; c++) {
      if (!hasVertBorder(r, c)) continue;

      const x = c * step - ext + (colXOffsets[c] || 0);
      const rowShift = rowYOffsets[r] || 0;
      const top = r * step + rowShift;
      const bottom = top + cellSize;

      const continuesUp = r > 0 && hasVertBorder(r - 1, c);
      const continuesDown = r < size - 1 && hasVertBorder(r + 1, c);
      const atTopEdge = r === 0;
      const atBottomEdge = r === size - 1;

      const y1 = (atTopEdge || continuesUp) ? top - ext : top;
      const y2 = (atBottomEdge || continuesDown) ? bottom + ext : bottom;

      segments.push({ x1: x, y1, x2: x, y2 });
    }
  }

  for (let r = 1; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!hasHorzBorder(r, c)) continue;

      const y = r * step - ext + (rowYOffsets[r] || 0);
      const left = c * step;
      const right = left + cellSize;

      const continuesLeft = c > 0 && hasHorzBorder(r, c - 1);
      const continuesRight = c < size - 1 && hasHorzBorder(r, c + 1);
      const atLeftEdge = c === 0;
      const atRightEdge = c === size - 1;

      const x1 = (atLeftEdge || continuesLeft) ? left - ext : left;
      const x2 = (atRightEdge || continuesRight) ? right + ext : right;

      segments.push({ x1, y1: y, x2, y2: y });
    }
  }

  const pathD = segments.map(s => `M${s.x1},${s.y1} L${s.x2},${s.y2}`).join(' ');

  const pad = gap / 2;
  const borderPad = 1.5;

  return (
    <svg
      className="absolute pointer-events-none z-10"
      style={{ left: -pad, top: -pad, width: totalSize + pad * 2, height: totalSize + pad * 2 }}
      viewBox={`${-pad} ${-pad} ${totalSize + pad * 2} ${totalSize + pad * 2}`}
    >
      <defs>
        <filter id="border-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="blur1" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g filter="url(#border-glow)">
        <rect
          x={-pad + borderPad}
          y={-pad + borderPad}
          width={totalSize + pad * 2 - borderPad * 2}
          height={totalSize + pad * 2 - borderPad * 2}
          fill="none"
          stroke="#00ff55"
          strokeWidth="4.5"
          rx="12"
          ry="12"
          strokeOpacity="1"
        />

        <path
          d={pathD}
          fill="none"
          stroke="#00ff55"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="1"
        />
      </g>
    </svg>
  );
}
