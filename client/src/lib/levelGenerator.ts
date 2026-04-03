import { Level, Zone, CellCoord } from "./types";

const WORLD_ELEMENTS: Record<number, string[]> = {
  1: ["Wind", "Earth", "Fire", "Water"],
  2: ["Wood", "Metal", "Glass", "Rubber", "Plastic"],
  3: ["Metal", "Rubber", "Plastic", "Glass", "Electricity", "Fuel"],
  4: ["Water", "Heat", "Gas", "Carbon", "Metal", "Acid", "Base"],
};

const WORLD_RECIPES: Record<number, Record<string, string[]>> = {
  1: {
    "Mud": ["Earth", "Water"],
    "Lightning": ["Wind", "Fire"],
    "Dust": ["Wind", "Earth"],
    "Steam": ["Fire", "Water"],
    "Ice": ["Wind", "Water"],
    "Lava": ["Earth", "Fire"],
    "Storm": ["Wind", "Fire", "Water"],
    "Sand": ["Wind", "Earth", "Fire"],
    "Clay": ["Earth", "Fire", "Water"],
    "Life": ["Wind", "Earth", "Water"],
    "Energy": ["Wind", "Earth", "Fire", "Water"],
  },
  2: {
    "Plywood": ["Wood", "Metal"],
    "Mirror": ["Metal", "Glass"],
    "Goggle": ["Glass", "Rubber"],
    "Seal": ["Rubber", "Plastic"],
    "Crate": ["Wood", "Plastic"],
    "Window": ["Wood", "Glass"],
    "Tire": ["Metal", "Rubber"],
    "Case": ["Metal", "Plastic"],
    "Slingshot": ["Wood", "Rubber"],
    "Laminate": ["Glass", "Plastic"],
    "Frame": ["Wood", "Metal", "Glass"],
    "Gear": ["Metal", "Rubber", "Plastic"],
    "Greenhouse": ["Wood", "Glass", "Plastic"],
    "Spring": ["Metal", "Glass", "Rubber"],
    "Bumper": ["Wood", "Rubber", "Plastic"],
    "Clamp": ["Wood", "Metal", "Rubber"],
    "Fixture": ["Wood", "Metal", "Plastic"],
    "Grip": ["Glass", "Rubber", "Plastic"],
    "Machine": ["Wood", "Metal", "Glass", "Rubber"],
    "Device": ["Metal", "Glass", "Rubber", "Plastic"],
    "Cabinet": ["Wood", "Glass", "Rubber", "Plastic"],
    "Console": ["Wood", "Metal", "Rubber", "Plastic"],
    "Toolkit": ["Wood", "Metal", "Glass", "Plastic"],
    "Core": ["Wood", "Metal", "Glass", "Rubber", "Plastic"],
  },
  3: {
    "Wire": ["Metal", "Electricity"],
    "Gasket": ["Rubber", "Plastic"],
    "Pipe": ["Metal", "Plastic"],
    "Switch": ["Metal", "Glass"],
    "Coil": ["Metal", "Rubber"],
    "Cell": ["Glass", "Electricity"],
    "Tank": ["Plastic", "Fuel"],
    "Valve": ["Rubber", "Fuel"],
    "Flare": ["Glass", "Fuel"],
    "Cable": ["Rubber", "Electricity"],
    "Goggle": ["Glass", "Rubber"],
    "Chip": ["Electricity", "Plastic"],
    "Screen": ["Glass", "Plastic"],
    "Burner": ["Fuel", "Metal"],
    "Welder": ["Electricity", "Fuel"],
    "Motor": ["Metal", "Electricity", "Fuel"],
    "Sensor": ["Glass", "Plastic", "Electricity"],
    "Pump": ["Metal", "Rubber", "Fuel"],
    "Filter": ["Plastic", "Glass", "Rubber"],
    "Solenoid": ["Electricity", "Metal", "Rubber"],
    "Lantern": ["Fuel", "Glass", "Plastic"],
    "Vacuum Tube": ["Electricity", "Glass", "Rubber"],
    "Canister": ["Fuel", "Metal", "Plastic"],
    "Gauge": ["Glass", "Metal", "Rubber"],
    "Lighthouse": ["Electricity", "Fuel", "Glass"],
    "Visor": ["Glass", "Metal", "Plastic"],
    "Dynamo": ["Electricity", "Fuel", "Rubber"],
    "Battery": ["Electricity", "Fuel", "Plastic"],
    "Relay": ["Electricity", "Glass", "Metal"],
    "Circuit": ["Electricity", "Metal", "Plastic"],
    "Hose": ["Fuel", "Plastic", "Rubber"],
    "Piston": ["Metal", "Plastic", "Rubber"],
    "Cartridge": ["Electricity", "Plastic", "Rubber"],
    "Nozzle": ["Fuel", "Glass", "Rubber"],
    "Turbine": ["Fuel", "Glass", "Metal"],
    "Generator": ["Metal", "Rubber", "Electricity", "Fuel"],
    "Reactor": ["Metal", "Glass", "Electricity", "Fuel"],
    "Amplifier": ["Electricity", "Glass", "Plastic", "Rubber"],
    "Transformer": ["Electricity", "Glass", "Metal", "Plastic"],
    "Compressor": ["Fuel", "Glass", "Plastic", "Rubber"],
    "Furnace": ["Fuel", "Metal", "Plastic", "Rubber"],
    "Regulator": ["Electricity", "Metal", "Plastic", "Rubber"],
    "Pressure Vessel": ["Fuel", "Glass", "Metal", "Rubber"],
    "Terminal": ["Electricity", "Fuel", "Metal", "Plastic"],
    "Exhaust": ["Electricity", "Fuel", "Plastic", "Rubber"],
    "Floodlight": ["Electricity", "Fuel", "Glass", "Rubber"],
    "Cockpit": ["Glass", "Metal", "Plastic", "Rubber"],
    "Processor": ["Electricity", "Glass", "Metal", "Rubber"],
    "Powercore": ["Electricity", "Fuel", "Metal", "Rubber", "Plastic"],
    "Rig": ["Electricity", "Fuel", "Glass", "Metal", "Rubber"],
    "Capsule": ["Electricity", "Fuel", "Glass", "Plastic", "Rubber"],
    "Network": ["Electricity", "Glass", "Metal", "Plastic", "Rubber"],
    "System": ["Fuel", "Glass", "Metal", "Plastic", "Rubber"],
    "Engine": ["Metal", "Rubber", "Plastic", "Glass", "Electricity", "Fuel"],
  },
  4: {
    "Brine": ["Water", "Heat"],
    "Vapor": ["Water", "Gas"],
    "Ink": ["Water", "Carbon"],
    "Rust": ["Water", "Metal"],
    "Blight": ["Water", "Acid"],
    "Alkali": ["Base", "Water"],
    "Arc Plasma": ["Gas", "Heat"],
    "Smog": ["Gas", "Carbon"],
    "Ingot": ["Metal", "Gas"],
    "Acid Cloud": ["Gas", "Acid"],
    "Foam": ["Gas", "Base"],
    "Resin": ["Carbon", "Heat"],
    "Coal": ["Metal", "Carbon"],
    "Limestone": ["Carbon", "Acid"],
    "Alloy": ["Heat", "Metal"],
    "Cinder": ["Heat", "Acid"],
    "Etch": ["Metal", "Acid"],
    "Oxide": ["Metal", "Base"],
    "Salt": ["Acid", "Base"],
    "Tonic": ["Water", "Heat", "Gas"],
    "Calcium": ["Water", "Heat", "Carbon"],
    "Deposit": ["Water", "Heat", "Metal"],
    "Potion": ["Water", "Heat", "Acid"],
    "Cement": ["Water", "Heat", "Base"],
    "Haze": ["Water", "Gas", "Carbon"],
    "Dross": ["Water", "Gas", "Metal"],
    "Solvent": ["Water", "Gas", "Acid"],
    "Spray": ["Water", "Gas", "Base"],
    "Pigment": ["Water", "Carbon", "Metal"],
    "Reagent": ["Water", "Carbon", "Acid"],
    "Slurry": ["Water", "Carbon", "Base"],
    "Lotion": ["Water", "Metal", "Acid"],
    "Rinse": ["Water", "Metal", "Base"],
    "Antidote": ["Water", "Acid", "Base"],
    "Graphite": ["Heat", "Gas", "Carbon"],
    "Smelt": ["Heat", "Gas", "Metal"],
    "Fume": ["Heat", "Gas", "Acid"],
    "Calciner": ["Heat", "Gas", "Base"],
    "Crucible": ["Heat", "Carbon", "Metal"],
    "Char": ["Heat", "Carbon", "Acid"],
    "Blaze": ["Heat", "Metal", "Acid"],
    "Quench": ["Heat", "Metal", "Base"],
    "Flash": ["Heat", "Acid", "Base"],
    "Rocket": ["Gas", "Carbon", "Metal"],
    "Fumarate": ["Gas", "Carbon", "Acid"],
    "Cloud": ["Gas", "Carbon", "Base"],
    "Corrosion": ["Gas", "Metal", "Acid"],
    "Vent": ["Gas", "Metal", "Base"],
    "Aerosol": ["Gas", "Acid", "Base"],
    "Tarnish": ["Carbon", "Metal", "Acid"],
    "Compound": ["Carbon", "Metal", "Base"],
    "Vinegar": ["Carbon", "Acid", "Base"],
    "Patina": ["Metal", "Acid", "Base"],
    "Formula": ["Water", "Carbon", "Gas", "Heat"],
    "Converter": ["Heat", "Metal", "Acid", "Base"],
    "Mixture": ["Water", "Heat", "Gas", "Carbon", "Metal"],
    "Solution": ["Water", "Heat", "Gas", "Carbon", "Metal", "Acid", "Base"],
  },
};

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function shuffleArray<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateLatinSquare(n: number, seed: number, elements: string[]): string[][] {
  const rng = seededRandom(seed);

  const symbolPerm = shuffleArray(Array.from({ length: n }, (_, i) => i), rng);

  const multipliers: number[] = [];
  for (let m = 1; m < n; m++) {
    let coprime = true;
    for (let d = 2; d <= Math.min(m, n); d++) {
      if (m % d === 0 && n % d === 0) { coprime = false; break; }
    }
    if (coprime) multipliers.push(m);
  }
  if (multipliers.length === 0) multipliers.push(1);

  const strategy = Math.floor(rng() * 4);
  let numGrid: number[][] = [];

  const offsets = shuffleArray(Array.from({ length: n }, (_, i) => i), rng);
  const mult = multipliers[Math.floor(rng() * multipliers.length)];

  if (strategy <= 1) {
    const colMult = strategy === 0 ? 1 : mult;
    for (let r = 0; r < n; r++) {
      const row: number[] = [];
      for (let c = 0; c < n; c++) {
        row.push((offsets[r] + colMult * c) % n);
      }
      numGrid.push(row);
    }
  } else {
    const colMult = strategy === 2 ? 1 : mult;
    const base: number[][] = [];
    for (let r = 0; r < n; r++) {
      const row: number[] = [];
      for (let c = 0; c < n; c++) {
        row.push((offsets[r] + colMult * c) % n);
      }
      base.push(row);
    }
    numGrid = Array.from({ length: n }, (_, c) => 
      Array.from({ length: n }, (_, r) => base[r][c])
    );
  }

  const rowPerm = shuffleArray(Array.from({ length: n }, (_, i) => i), rng);
  const colPerm = shuffleArray(Array.from({ length: n }, (_, i) => i), rng);

  const grid: string[][] = [];
  for (let r = 0; r < n; r++) {
    grid.push([]);
    for (let c = 0; c < n; c++) {
      const val = numGrid[rowPerm[r]][colPerm[c]];
      grid[r].push(elements[symbolPerm[val]]);
    }
  }

  return grid;
}

function getNeighbors(r: number, c: number, n: number): CellCoord[] {
  const neighbors: CellCoord[] = [];
  if (r > 0) neighbors.push({ row: r - 1, col: c });
  if (r < n - 1) neighbors.push({ row: r + 1, col: c });
  if (c > 0) neighbors.push({ row: r, col: c - 1 });
  if (c < n - 1) neighbors.push({ row: r, col: c + 1 });
  return neighbors;
}

function partitionGrid(n: number, seed: number, levelInWorld: number): CellCoord[][] {
  const rng = seededRandom(seed + 7777);
  const visited = Array.from({ length: n }, () => Array(n).fill(false));
  const zones: CellCoord[][] = [];

  const difficulty = Math.min(1, (levelInWorld - 1) / 29);

  const allCells: CellCoord[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      allCells.push({ row: r, col: c });
    }
  }

  const startOrder = Math.floor(rng() * 4);
  if (startOrder === 0) {
    for (let i = allCells.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [allCells[i], allCells[j]] = [allCells[j], allCells[i]];
    }
  } else if (startOrder === 1) {
    allCells.sort((a, b) => {
      const da = Math.abs(a.row - Math.floor(n / 2)) + Math.abs(a.col - Math.floor(n / 2));
      const db = Math.abs(b.row - Math.floor(n / 2)) + Math.abs(b.col - Math.floor(n / 2));
      return da - db + (rng() - 0.5) * 2;
    });
  } else if (startOrder === 2) {
    allCells.sort(() => rng() - 0.5);
    allCells.sort((a, b) => (a.row + a.col) - (b.row + b.col) + (rng() - 0.5));
  } else {
    allCells.sort((a, b) => {
      const da = Math.abs(a.row - Math.floor(n / 2)) + Math.abs(a.col - Math.floor(n / 2));
      const db = Math.abs(b.row - Math.floor(n / 2)) + Math.abs(b.col - Math.floor(n / 2));
      return db - da + (rng() - 0.5) * 2;
    });
  }

  const sizeDistributions: [number, number][] = [];
  if (difficulty < 0.2) {
    sizeDistributions.push([2, 0.5], [3, 0.85], [1, 1.0]);
  } else if (difficulty < 0.5) {
    sizeDistributions.push([2, 0.25], [3, 0.65], [4, 0.9], [1, 1.0]);
  } else if (difficulty < 0.8) {
    sizeDistributions.push([3, 0.3], [4, 0.6], [2, 0.8], [5, 0.95], [1, 1.0]);
  } else {
    sizeDistributions.push([3, 0.2], [4, 0.45], [5, 0.7], [2, 0.85], [6, 0.95], [1, 1.0]);
  }

  function pickTargetSize(): number {
    const r = rng();
    for (const [size, threshold] of sizeDistributions) {
      if (r < threshold) return Math.min(size, n * n);
    }
    return 2;
  }

  const shapeMode = Math.floor(rng() * 3);

  for (const startCell of allCells) {
    if (visited[startCell.row][startCell.col]) continue;

    const targetSize = pickTargetSize();
    const zone: CellCoord[] = [startCell];
    visited[startCell.row][startCell.col] = true;

    let attempts = 0;
    const maxAttempts = 80;

    if (shapeMode === 0 || (shapeMode === 2 && rng() > 0.5)) {
      while (zone.length < targetSize && attempts < maxAttempts) {
        attempts++;
        const expandFrom = zone[Math.floor(rng() * zone.length)];
        const neighbors = getNeighbors(expandFrom.row, expandFrom.col, n);
        const unvisitedNeighbors = neighbors.filter(nb => !visited[nb.row][nb.col]);
        if (unvisitedNeighbors.length > 0) {
          const chosen = unvisitedNeighbors[Math.floor(rng() * unvisitedNeighbors.length)];
          zone.push(chosen);
          visited[chosen.row][chosen.col] = true;
        }
      }
    } else {
      const tip = zone[zone.length - 1];
      const dirs = shuffleArray([[-1,0],[1,0],[0,-1],[0,1]], rng);
      let dr = dirs[0][0], dc = dirs[0][1];
      let cr = tip.row, cc = tip.col;

      while (zone.length < targetSize && attempts < maxAttempts) {
        attempts++;
        const nr = cr + dr, nc = cc + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && !visited[nr][nc]) {
          zone.push({ row: nr, col: nc });
          visited[nr][nc] = true;
          cr = nr; cc = nc;
          if (rng() < 0.35 && zone.length < targetSize) {
            const turnDirs = shuffleArray([[-1,0],[1,0],[0,-1],[0,1]], rng);
            for (const [tdr, tdc] of turnDirs) {
              if (tdr === -dr && tdc === -dc) continue;
              const tnr = cr + tdr, tnc = cc + tdc;
              if (tnr >= 0 && tnr < n && tnc >= 0 && tnc < n && !visited[tnr][tnc]) {
                dr = tdr; dc = tdc; break;
              }
            }
          }
        } else {
          const altDirs = shuffleArray([[-1,0],[1,0],[0,-1],[0,1]], rng);
          let found = false;
          for (const [adr, adc] of altDirs) {
            const anr = cr + adr, anc = cc + adc;
            if (anr >= 0 && anr < n && anc >= 0 && anc < n && !visited[anr][anc]) {
              dr = adr; dc = adc; found = true; break;
            }
          }
          if (!found) {
            const expandFrom = zone[Math.floor(rng() * zone.length)];
            const neighbors = getNeighbors(expandFrom.row, expandFrom.col, n);
            const unvisitedNeighbors = neighbors.filter(nb => !visited[nb.row][nb.col]);
            if (unvisitedNeighbors.length > 0) {
              const chosen = unvisitedNeighbors[Math.floor(rng() * unvisitedNeighbors.length)];
              zone.push(chosen);
              visited[chosen.row][chosen.col] = true;
              cr = chosen.row; cc = chosen.col;
            } else break;
          }
        }
      }
    }

    zones.push(zone);
  }

  return zones;
}

function findRecipe(worldNum: number, ingredients: string[]): string {
  const recipes = WORLD_RECIPES[worldNum];
  if (!recipes) return "Unknown";

  const sortedIngredients = [...ingredients].sort();

  for (const [name, recipeIngredients] of Object.entries(recipes)) {
    const sortedRecipe = [...recipeIngredients].sort();
    if (sortedIngredients.length === sortedRecipe.length &&
        sortedIngredients.every((v, i) => v === sortedRecipe[i])) {
      return name;
    }
  }

  if (sortedIngredients.length === 1) return sortedIngredients[0];

  const prefixes: Record<number, string[]> = {
    2: ["Blend", "Mix", "Fusion", "Alloy", "Bond"],
    3: ["Compound", "Mixture", "Amalgam", "Infusion", "Synthesis"],
    4: ["Formula", "Concoction", "Tincture", "Elixir", "Essence"],
  };
  const hash = sortedIngredients.join("").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const list = prefixes[Math.min(sortedIngredients.length, 4)] || prefixes[4];
  return list[hash % list.length];
}

function getStarThresholds(worldNum: number, _levelInWorld: number): { three: number; two: number } {
  switch (worldNum) {
    case 1:
      return { three: 60, two: 120 };
    case 2:
      return { three: 90, two: 180 };
    case 3:
      return { three: 150, two: 300 };
    case 4:
      return { three: 240, two: 480 };
    default:
      return { three: 60, two: 120 };
  }
}

export function generateLevel(worldNum: number, levelInWorld: number): Level {
  const gridSize = worldNum === 1 ? 4 : worldNum === 2 ? 5 : worldNum === 3 ? 6 : 7;
  const elements = WORLD_ELEMENTS[worldNum];
  const globalSeed = (worldNum * 1000) + levelInWorld * 37 + (levelInWorld * levelInWorld) % 97;

  const solution = generateLatinSquare(gridSize, globalSeed, elements);
  const cellZones = partitionGrid(gridSize, globalSeed, levelInWorld);

  const rawZones: { cells: CellCoord[], ingredients: string[] }[] = cellZones.map(cells => {
    const ingredientSet = new Set<string>();
    cells.forEach(cell => ingredientSet.add(solution[cell.row][cell.col]));
    return { cells, ingredients: [...ingredientSet].sort() };
  });

  const finalZoneCells: CellCoord[][] = [];
  for (const raw of rawZones) {
    if (raw.cells.length === raw.ingredients.length) {
      finalZoneCells.push(raw.cells);
    } else {
      const remaining = [...raw.cells];
      while (remaining.length > 0) {
        const seed_cell = remaining.shift()!;
        const subZone: CellCoord[] = [seed_cell];
        const usedElements = new Set<string>([solution[seed_cell.row][seed_cell.col]]);
        const usedKeys = new Set<string>([`${seed_cell.row},${seed_cell.col}`]);

        let changed = true;
        while (changed) {
          changed = false;
          for (let i = remaining.length - 1; i >= 0; i--) {
            const c = remaining[i];
            const el = solution[c.row][c.col];
            if (usedElements.has(el)) continue;
            const adjacent = subZone.some(sc =>
              (Math.abs(sc.row - c.row) + Math.abs(sc.col - c.col)) === 1
            );
            if (adjacent) {
              subZone.push(c);
              usedElements.add(el);
              usedKeys.add(`${c.row},${c.col}`);
              remaining.splice(i, 1);
              changed = true;
            }
          }
        }
        finalZoneCells.push(subZone);
      }
    }
  }

  const zones: Zone[] = finalZoneCells.map((cells, idx) => {
    const ingredientSet = new Set<string>();
    cells.forEach(cell => ingredientSet.add(solution[cell.row][cell.col]));
    const ingredients = [...ingredientSet].sort();
    const recipeName = findRecipe(worldNum, ingredients);
    return {
      id: `z${idx + 1}`,
      recipeName,
      ingredients,
      cells,
    };
  });

  return {
    id: `w${worldNum}-l${String(levelInWorld).padStart(2, '0')}`,
    worldId: `world${worldNum}`,
    size: gridSize,
    elements,
    zones,
    canonicalSolution: solution,
    starThresholds: getStarThresholds(worldNum, levelInWorld),
  };
}
