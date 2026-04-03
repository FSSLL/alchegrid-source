import type { Level, Zone, CellCoord, ElementID } from "../lib/types";

interface RecipeDef {
  name: string;
  ingredients: ElementID[];
}

const WORLD_ELEMENTS: Record<number, ElementID[]> = {
  1: ["Wind", "Earth", "Fire", "Water"],
  2: ["Wood", "Metal", "Glass", "Rubber", "Plastic"],
  3: ["Metal", "Rubber", "Plastic", "Glass", "Electricity", "Fuel"],
  4: ["Water", "Heat", "Gas", "Carbon", "Metal", "Acid", "Base"],
};

const WORLD_RECIPES: Record<number, RecipeDef[]> = {
  1: [
    { name: "Mud", ingredients: ["Earth", "Water"] },
    { name: "Lightning", ingredients: ["Wind", "Fire"] },
    { name: "Dust", ingredients: ["Wind", "Earth"] },
    { name: "Geyser", ingredients: ["Fire", "Water"] },
    { name: "Ice", ingredients: ["Wind", "Water"] },
    { name: "Lava", ingredients: ["Earth", "Fire"] },
    { name: "Storm", ingredients: ["Wind", "Fire", "Water"] },
    { name: "Sand", ingredients: ["Wind", "Earth", "Fire"] },
    { name: "Clay", ingredients: ["Earth", "Fire", "Water"] },
    { name: "Life", ingredients: ["Wind", "Earth", "Water"] },
    { name: "Energy", ingredients: ["Wind", "Earth", "Fire", "Water"] },
  ],
  2: [
    { name: "Plywood", ingredients: ["Wood", "Metal"] },
    { name: "Mirror", ingredients: ["Metal", "Glass"] },
    { name: "Goggle", ingredients: ["Glass", "Rubber"] },
    { name: "Seal", ingredients: ["Rubber", "Plastic"] },
    { name: "Crate", ingredients: ["Wood", "Plastic"] },
    { name: "Window", ingredients: ["Wood", "Glass"] },
    { name: "Tire", ingredients: ["Metal", "Rubber"] },
    { name: "Case", ingredients: ["Metal", "Plastic"] },
    { name: "Slingshot", ingredients: ["Wood", "Rubber"] },
    { name: "Laminate", ingredients: ["Glass", "Plastic"] },
    { name: "Frame", ingredients: ["Wood", "Metal", "Glass"] },
    { name: "Gear", ingredients: ["Metal", "Rubber", "Plastic"] },
    { name: "Greenhouse", ingredients: ["Wood", "Glass", "Plastic"] },
    { name: "Spring", ingredients: ["Metal", "Glass", "Rubber"] },
    { name: "Bumper", ingredients: ["Wood", "Rubber", "Plastic"] },
    { name: "Clamp", ingredients: ["Wood", "Metal", "Rubber"] },
    { name: "Fixture", ingredients: ["Wood", "Metal", "Plastic"] },
    { name: "Grip", ingredients: ["Glass", "Rubber", "Plastic"] },
    { name: "Machine", ingredients: ["Wood", "Metal", "Glass", "Rubber"] },
    { name: "Device", ingredients: ["Metal", "Glass", "Rubber", "Plastic"] },
    { name: "Cabinet", ingredients: ["Wood", "Glass", "Rubber", "Plastic"] },
    { name: "Console", ingredients: ["Wood", "Metal", "Rubber", "Plastic"] },
    { name: "Toolkit", ingredients: ["Wood", "Metal", "Glass", "Plastic"] },
    { name: "Core", ingredients: ["Wood", "Metal", "Glass", "Rubber", "Plastic"] },
  ],
  3: [
    { name: "Wire", ingredients: ["Metal", "Electricity"] },
    { name: "Gasket", ingredients: ["Rubber", "Plastic"] },
    { name: "Pipe", ingredients: ["Metal", "Plastic"] },
    { name: "Switch", ingredients: ["Metal", "Glass"] },
    { name: "Coil", ingredients: ["Metal", "Rubber"] },
    { name: "Cell", ingredients: ["Glass", "Electricity"] },
    { name: "Tank", ingredients: ["Plastic", "Fuel"] },
    { name: "Valve", ingredients: ["Rubber", "Fuel"] },
    { name: "Flare", ingredients: ["Glass", "Fuel"] },
    { name: "Cable", ingredients: ["Rubber", "Electricity"] },
    { name: "Goggle", ingredients: ["Glass", "Rubber"] },
    { name: "Chip", ingredients: ["Electricity", "Plastic"] },
    { name: "Screen", ingredients: ["Glass", "Plastic"] },
    { name: "Burner", ingredients: ["Fuel", "Metal"] },
    { name: "Welder", ingredients: ["Electricity", "Fuel"] },
    { name: "Motor", ingredients: ["Metal", "Electricity", "Fuel"] },
    { name: "Sensor", ingredients: ["Glass", "Plastic", "Electricity"] },
    { name: "Pump", ingredients: ["Metal", "Rubber", "Fuel"] },
    { name: "Filter", ingredients: ["Plastic", "Glass", "Rubber"] },
    { name: "Solenoid", ingredients: ["Electricity", "Metal", "Rubber"] },
    { name: "Lantern", ingredients: ["Fuel", "Glass", "Plastic"] },
    { name: "Vacuum Tube", ingredients: ["Electricity", "Glass", "Rubber"] },
    { name: "Canister", ingredients: ["Fuel", "Metal", "Plastic"] },
    { name: "Gauge", ingredients: ["Glass", "Metal", "Rubber"] },
    { name: "Lighthouse", ingredients: ["Electricity", "Fuel", "Glass"] },
    { name: "Visor", ingredients: ["Glass", "Metal", "Plastic"] },
    { name: "Dynamo", ingredients: ["Electricity", "Fuel", "Rubber"] },
    { name: "Battery", ingredients: ["Electricity", "Fuel", "Plastic"] },
    { name: "Relay", ingredients: ["Electricity", "Glass", "Metal"] },
    { name: "Circuit", ingredients: ["Electricity", "Metal", "Plastic"] },
    { name: "Hose", ingredients: ["Fuel", "Plastic", "Rubber"] },
    { name: "Piston", ingredients: ["Metal", "Plastic", "Rubber"] },
    { name: "Cartridge", ingredients: ["Electricity", "Plastic", "Rubber"] },
    { name: "Nozzle", ingredients: ["Fuel", "Glass", "Rubber"] },
    { name: "Turbine", ingredients: ["Fuel", "Glass", "Metal"] },
    { name: "Generator", ingredients: ["Metal", "Rubber", "Electricity", "Fuel"] },
    { name: "Reactor", ingredients: ["Metal", "Glass", "Electricity", "Fuel"] },
    { name: "Amplifier", ingredients: ["Electricity", "Glass", "Plastic", "Rubber"] },
    { name: "Transformer", ingredients: ["Electricity", "Glass", "Metal", "Plastic"] },
    { name: "Engine", ingredients: ["Metal", "Rubber", "Plastic", "Glass", "Electricity", "Fuel"] },
  ],
  4: [
    { name: "Brine", ingredients: ["Water", "Heat"] },
    { name: "Vapor", ingredients: ["Water", "Gas"] },
    { name: "Ink", ingredients: ["Water", "Carbon"] },
    { name: "Rust", ingredients: ["Water", "Metal"] },
    { name: "Blight", ingredients: ["Water", "Acid"] },
    { name: "Alkali", ingredients: ["Base", "Water"] },
    { name: "Arc Plasma", ingredients: ["Gas", "Heat"] },
    { name: "Smog", ingredients: ["Gas", "Carbon"] },
    { name: "Ingot", ingredients: ["Metal", "Gas"] },
    { name: "Acid Cloud", ingredients: ["Gas", "Acid"] },
    { name: "Resin", ingredients: ["Carbon", "Heat"] },
    { name: "Coal", ingredients: ["Metal", "Carbon"] },
    { name: "Limestone", ingredients: ["Carbon", "Acid"] },
    { name: "Alloy", ingredients: ["Heat", "Metal"] },
    { name: "Cinder", ingredients: ["Heat", "Acid"] },
    { name: "Etch", ingredients: ["Metal", "Acid"] },
    { name: "Salt", ingredients: ["Acid", "Base"] },
    { name: "Tonic", ingredients: ["Water", "Heat", "Gas"] },
    { name: "Deposit", ingredients: ["Water", "Heat", "Metal"] },
    { name: "Potion", ingredients: ["Water", "Heat", "Acid"] },
    { name: "Cement", ingredients: ["Water", "Heat", "Base"] },
    { name: "Haze", ingredients: ["Water", "Gas", "Carbon"] },
    { name: "Dross", ingredients: ["Water", "Gas", "Metal"] },
    { name: "Solvent", ingredients: ["Water", "Gas", "Acid"] },
    { name: "Spray", ingredients: ["Water", "Gas", "Base"] },
    { name: "Pigment", ingredients: ["Water", "Carbon", "Metal"] },
    { name: "Reagent", ingredients: ["Water", "Carbon", "Acid"] },
    { name: "Graphite", ingredients: ["Heat", "Gas", "Carbon"] },
    { name: "Smelt", ingredients: ["Heat", "Gas", "Metal"] },
    { name: "Fume", ingredients: ["Heat", "Gas", "Acid"] },
    { name: "Crucible", ingredients: ["Heat", "Carbon", "Metal"] },
    { name: "Blaze", ingredients: ["Heat", "Metal", "Acid"] },
    { name: "Corrosion", ingredients: ["Gas", "Metal", "Acid"] },
    { name: "Vent", ingredients: ["Gas", "Metal", "Base"] },
    { name: "Aerosol", ingredients: ["Gas", "Acid", "Base"] },
    { name: "Patina", ingredients: ["Metal", "Acid", "Base"] },
    { name: "Formula", ingredients: ["Water", "Carbon", "Gas", "Heat"] },
    { name: "Converter", ingredients: ["Heat", "Metal", "Acid", "Base"] },
  ],
};

interface LevelSpec {
  world: number;
  difficulty: number;
}

function getLevelSpec(levelNum: number): LevelSpec {
  if (levelNum <= 10) {
    return { world: 1, difficulty: (levelNum - 1) / 9 };
  } else if (levelNum <= 20) {
    return { world: 2, difficulty: (levelNum - 11) / 9 };
  } else if (levelNum <= 30) {
    const d = (levelNum - 21) / 9;
    return { world: (levelNum % 2 === 0) ? 1 : 2, difficulty: 0.4 + d * 0.6 };
  } else if (levelNum <= 40) {
    return { world: 3, difficulty: (levelNum - 31) / 9 };
  } else if (levelNum <= 50) {
    const d = (levelNum - 41) / 9;
    return { world: (levelNum % 2 === 0) ? 2 : 3, difficulty: 0.4 + d * 0.6 };
  } else if (levelNum <= 60) {
    return { world: 4, difficulty: (levelNum - 51) / 9 };
  } else {
    const d = (levelNum - 61) / 9;
    return { world: (levelNum % 2 === 0) ? 3 : 4, difficulty: 0.7 + d * 0.3 };
  }
}

function seededRand(seed: number) {
  let s = ((seed % 2147483647) + 2147483647) % 2147483647;
  if (s === 0) s = 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildLatinSquare(elements: ElementID[], seed: number): ElementID[][] {
  const rand = seededRand(seed);
  const n = elements.length;
  const symbolPerm = shuffle(Array.from({ length: n }, (_, i) => i), rand);

  const multipliers: number[] = [];
  for (let m = 1; m < n; m++) {
    let coprime = true;
    for (let d = 2; d <= Math.min(m, n); d++) {
      if (m % d === 0 && n % d === 0) { coprime = false; break; }
    }
    if (coprime) multipliers.push(m);
  }
  if (multipliers.length === 0) multipliers.push(1);

  const strategy = Math.floor(rand() * 4);
  const offsets = shuffle(Array.from({ length: n }, (_, i) => i), rand);
  const mult = multipliers[Math.floor(rand() * multipliers.length)];
  let numGrid: number[][] = [];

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

  const rowPerm = shuffle(Array.from({ length: n }, (_, i) => i), rand);
  const colPerm = shuffle(Array.from({ length: n }, (_, i) => i), rand);

  const grid: ElementID[][] = [];
  for (let r = 0; r < n; r++) {
    const row: ElementID[] = [];
    for (let c = 0; c < n; c++) {
      const val = numGrid[rowPerm[r]][colPerm[c]];
      row.push(elements[symbolPerm[val]]);
    }
    grid.push(row);
  }
  return grid;
}

function tryBuildZone(
  start: CellCoord,
  recipe: RecipeDef,
  solution: ElementID[][],
  covered: Set<string>,
  size: number,
  rand: () => number
): CellCoord[] | null {
  const needed = [...recipe.ingredients];
  const startEl = solution[start.row][start.col];
  const idx = needed.indexOf(startEl);
  if (idx < 0) return null;
  needed.splice(idx, 1);

  const zone: CellCoord[] = [{ row: start.row, col: start.col }];
  const usedKeys = new Set([`${start.row},${start.col}`]);

  while (needed.length > 0) {
    const candidates: { row: number; col: number; el: string }[] = [];
    for (const zc of zone) {
      for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const nr = zc.row + dr;
        const nc = zc.col + dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const nk = `${nr},${nc}`;
        if (covered.has(nk) || usedKeys.has(nk)) continue;
        const el = solution[nr][nc];
        if (needed.includes(el)) {
          candidates.push({ row: nr, col: nc, el });
        }
      }
    }
    if (candidates.length === 0) return null;

    const pick = candidates[Math.floor(rand() * candidates.length)];
    const pickIdx = needed.indexOf(pick.el);
    needed.splice(pickIdx, 1);
    zone.push({ row: pick.row, col: pick.col });
    usedKeys.add(`${pick.row},${pick.col}`);
  }
  return zone;
}

function generateZones(
  solution: ElementID[][],
  recipes: RecipeDef[],
  seed: number,
  difficulty: number
): Zone[] {
  const size = solution.length;
  const rand = seededRand(seed * 31 + 7);
  const covered = new Set<string>();
  const zones: Zone[] = [];
  let zoneId = 1;

  const allCells: CellCoord[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      allCells.push({ row: r, col: c });
    }
  }
  const shuffledCells = shuffle(allCells, rand);

  const minIngredients = difficulty < 0.3 ? 2 : difficulty < 0.7 ? 2 : 3;
  const preferLarger = difficulty > 0.5;

  const sortedRecipes = [...recipes].sort((a, b) => {
    if (preferLarger) return b.ingredients.length - a.ingredients.length;
    return a.ingredients.length - b.ingredients.length;
  });

  for (const startCell of shuffledCells) {
    const key = `${startCell.row},${startCell.col}`;
    if (covered.has(key)) continue;
    const startElement = solution[startCell.row][startCell.col];

    const candidateRecipes = preferLarger
      ? sortedRecipes.filter(r => r.ingredients.length >= minIngredients && r.ingredients.includes(startElement))
      : shuffle(sortedRecipes.filter(r => r.ingredients.includes(startElement)), rand);

    const smallRecipes = shuffle(
      sortedRecipes.filter(r => r.ingredients.length < minIngredients && r.ingredients.includes(startElement)),
      rand
    );

    let placed = false;

    for (const recipe of candidateRecipes) {
      const zone = tryBuildZone(startCell, recipe, solution, covered, size, rand);
      if (zone) {
        const ingredientSet = new Set<string>();
        for (const c of zone) ingredientSet.add(solution[c.row][c.col]);

        zones.push({
          id: `hz${zoneId++}`,
          recipeName: recipe.name,
          ingredients: [...ingredientSet].sort(),
          cells: zone,
        });
        for (const c of zone) covered.add(`${c.row},${c.col}`);
        placed = true;
        break;
      }
    }

    if (!placed) {
      for (const recipe of smallRecipes) {
        const zone = tryBuildZone(startCell, recipe, solution, covered, size, rand);
        if (zone) {
          const ingredientSet = new Set<string>();
          for (const c of zone) ingredientSet.add(solution[c.row][c.col]);

          zones.push({
            id: `hz${zoneId++}`,
            recipeName: recipe.name,
            ingredients: [...ingredientSet].sort(),
            cells: zone,
          });
          for (const c of zone) covered.add(`${c.row},${c.col}`);
          placed = true;
          break;
        }
      }
    }

    if (!placed) {
      zones.push({
        id: `hz${zoneId++}`,
        recipeName: startElement,
        ingredients: [startElement],
        cells: [startCell],
      });
      covered.add(key);
    }
  }
  return zones;
}

function generateHardcoreLevel(levelNum: number): Level {
  const spec = getLevelSpec(levelNum);
  const elements = WORLD_ELEMENTS[spec.world];
  const recipes = WORLD_RECIPES[spec.world];
  const gridSize = elements.length;
  const seed = levelNum * 97 + 13 + Math.floor(spec.difficulty * 50);

  const solution = buildLatinSquare(elements, seed);

  let zones: Zone[] = [];
  for (let attempt = 0; attempt < 20; attempt++) {
    zones = generateZones(solution, recipes, levelNum * 1000 + attempt * 137, spec.difficulty);
    const coveredCount = zones.reduce((sum, z) => sum + z.cells.length, 0);
    if (coveredCount === gridSize * gridSize) break;
  }

  return {
    id: `hardcore-${levelNum}`,
    worldId: "hardcore",
    size: gridSize,
    elements,
    zones,
    canonicalSolution: solution,
    starThresholds: { three: 60, two: 120 },
  };
}

export const HARDCORE_TOTAL_LEVELS = 70;

const levelCache: Record<number, Level> = {};

export function getHardcoreLevel(levelNum: number): Level | null {
  if (levelNum < 1 || levelNum > HARDCORE_TOTAL_LEVELS) return null;
  if (!levelCache[levelNum]) {
    levelCache[levelNum] = generateHardcoreLevel(levelNum);
  }
  return levelCache[levelNum];
}
