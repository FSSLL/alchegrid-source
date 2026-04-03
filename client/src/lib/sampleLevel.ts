import { Level } from "./types";

export const SAMPLE_LEVELS: Level[] = [
  {
    id: "w1-l1",
    worldId: "world1",
    size: 4,
    elements: ["Wind", "Earth", "Fire", "Water"],
    canonicalSolution: [
      ["Water", "Earth", "Fire", "Wind"],
      ["Earth", "Wind", "Water", "Fire"],
      ["Fire", "Water", "Wind", "Earth"],
      ["Wind", "Fire", "Earth", "Water"]
    ],
    starThresholds: { three: 60, two: 120 },
    zones: [
      { id: "z1", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }] },
      { id: "z2", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 0, col: 2 }, { row: 0, col: 3 }] },
      { id: "z3", recipeName: "Dust", ingredients: ["Wind", "Earth"], cells: [{ row: 1, col: 0 }, { row: 1, col: 1 }] },
      { id: "z4", recipeName: "Steam", ingredients: ["Fire", "Water"], cells: [{ row: 1, col: 2 }, { row: 1, col: 3 }] },
      { id: "z5", recipeName: "Steam", ingredients: ["Fire", "Water"], cells: [{ row: 2, col: 0 }, { row: 2, col: 1 }] },
      { id: "z6", recipeName: "Dust", ingredients: ["Wind", "Earth"], cells: [{ row: 2, col: 2 }, { row: 2, col: 3 }] },
      { id: "z7", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 3, col: 0 }, { row: 3, col: 1 }] },
      { id: "z8", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 3, col: 2 }, { row: 3, col: 3 }] }
    ]
  },
  {
    id: "w1-l2",
    worldId: "world1",
    size: 4,
    elements: ["Wind", "Earth", "Fire", "Water"],
    canonicalSolution: [
      ["Water", "Fire", "Wind", "Earth"],
      ["Wind", "Earth", "Water", "Fire"],
      ["Earth", "Water", "Fire", "Wind"],
      ["Fire", "Wind", "Earth", "Water"]
    ],
    starThresholds: { three: 65, two: 130 },
    zones: [
      { id: "z1", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 0, col: 0 }, { row: 1, col: 0 }] },
      { id: "z2", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 2, col: 0 }, { row: 3, col: 0 }] },
      { id: "z3", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 0, col: 1 }, { row: 1, col: 1 }] },
      { id: "z4", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 2, col: 1 }, { row: 3, col: 1 }] },
      { id: "z5", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 0, col: 2 }, { row: 1, col: 2 }] },
      { id: "z6", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 2, col: 2 }, { row: 3, col: 2 }] },
      { id: "z7", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 0, col: 3 }, { row: 1, col: 3 }] },
      { id: "z8", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 2, col: 3 }, { row: 3, col: 3 }] }
    ]
  },
  {
    id: "w1-l3",
    worldId: "world1",
    size: 4,
    elements: ["Wind", "Earth", "Fire", "Water"],
    canonicalSolution: [
      ["Wind", "Earth", "Fire", "Water"],
      ["Fire", "Water", "Wind", "Earth"],
      ["Earth", "Fire", "Water", "Wind"],
      ["Water", "Wind", "Earth", "Fire"]
    ],
    starThresholds: { three: 70, two: 140 },
    zones: [
      { id: "z1", recipeName: "Dust", ingredients: ["Wind", "Earth"], cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }] },
      { id: "z2", recipeName: "Steam", ingredients: ["Fire", "Water"], cells: [{ row: 0, col: 2 }, { row: 0, col: 3 }] },
      { id: "z3", recipeName: "Steam", ingredients: ["Fire", "Water"], cells: [{ row: 1, col: 0 }, { row: 1, col: 1 }] },
      { id: "z4", recipeName: "Dust", ingredients: ["Wind", "Earth"], cells: [{ row: 1, col: 2 }, { row: 1, col: 3 }] },
      { id: "z5", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 2, col: 0 }, { row: 3, col: 0 }] },
      { id: "z6", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 2, col: 1 }, { row: 3, col: 1 }] },
      { id: "z7", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 2, col: 2 }, { row: 3, col: 2 }] },
      { id: "z8", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 2, col: 3 }, { row: 3, col: 3 }] }
    ]
  },
  {
    id: "w1-l4",
    worldId: "world1",
    size: 4,
    elements: ["Wind", "Earth", "Fire", "Water"],
    canonicalSolution: [
      ["Wind", "Earth", "Fire", "Water"],
      ["Water", "Wind", "Earth", "Fire"],
      ["Fire", "Water", "Wind", "Earth"],
      ["Earth", "Fire", "Water", "Wind"]
    ],
    starThresholds: { three: 75, two: 150 },
    zones: [
      { id: "z1", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 0, col: 0 }, { row: 1, col: 0 }] },
      { id: "z2", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 2, col: 0 }, { row: 3, col: 0 }] },
      { id: "z3", recipeName: "Dust", ingredients: ["Wind", "Earth"], cells: [{ row: 0, col: 1 }, { row: 1, col: 1 }] },
      { id: "z4", recipeName: "Steam", ingredients: ["Fire", "Water"], cells: [{ row: 2, col: 1 }, { row: 3, col: 1 }] },
      { id: "z5", recipeName: "Steam", ingredients: ["Fire", "Water"], cells: [{ row: 0, col: 2 }, { row: 0, col: 3 }] },
      { id: "z6", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 1, col: 2 }, { row: 1, col: 3 }] },
      { id: "z7", recipeName: "Dust", ingredients: ["Wind", "Earth"], cells: [{ row: 2, col: 2 }, { row: 2, col: 3 }] },
      { id: "z8", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 3, col: 2 }, { row: 3, col: 3 }] }
    ]
  },
  {
    id: "w1-l5",
    worldId: "world1",
    size: 4,
    elements: ["Wind", "Earth", "Fire", "Water"],
    canonicalSolution: [
      ["Wind", "Water", "Earth", "Fire"],
      ["Water", "Fire", "Wind", "Earth"],
      ["Earth", "Wind", "Fire", "Water"],
      ["Fire", "Earth", "Water", "Wind"]
    ],
    starThresholds: { three: 80, two: 160 },
    zones: [
      { id: "z1", recipeName: "Energy", ingredients: ["Wind", "Earth", "Fire", "Water"], cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }, { row: 0, col: 3 }] },
      { id: "z2", recipeName: "Steam", ingredients: ["Fire", "Water"], cells: [{ row: 1, col: 0 }, { row: 1, col: 1 }] },
      { id: "z3", recipeName: "Dust", ingredients: ["Wind", "Earth"], cells: [{ row: 1, col: 2 }, { row: 1, col: 3 }] },
      { id: "z4", recipeName: "Dust", ingredients: ["Wind", "Earth"], cells: [{ row: 2, col: 0 }, { row: 2, col: 1 }] },
      { id: "z5", recipeName: "Steam", ingredients: ["Fire", "Water"], cells: [{ row: 2, col: 2 }, { row: 2, col: 3 }] },
      { id: "z6", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 3, col: 0 }, { row: 3, col: 1 }] },
      { id: "z7", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 3, col: 2 }, { row: 3, col: 3 }] }
    ]
  },
  {
    id: "w1-l6",
    worldId: "world1",
    size: 4,
    elements: ["Wind", "Earth", "Fire", "Water"],
    canonicalSolution: [
      ["Water", "Wind", "Earth", "Fire"],
      ["Earth", "Fire", "Water", "Wind"],
      ["Wind", "Earth", "Fire", "Water"],
      ["Fire", "Water", "Wind", "Earth"]
    ],
    starThresholds: { three: 85, two: 170 },
    zones: [
      { id: "z1", recipeName: "Energy", ingredients: ["Wind", "Earth", "Fire", "Water"], cells: [{ row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 }] },
      { id: "z2", recipeName: "Dust", ingredients: ["Wind", "Earth"], cells: [{ row: 0, col: 1 }, { row: 0, col: 2 }] },
      { id: "z3", recipeName: "Steam", ingredients: ["Fire", "Water"], cells: [{ row: 1, col: 1 }, { row: 1, col: 2 }] },
      { id: "z4", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 2, col: 1 }, { row: 2, col: 2 }] },
      { id: "z5", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 3, col: 1 }, { row: 3, col: 2 }] },
      { id: "z6", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 0, col: 3 }, { row: 1, col: 3 }] },
      { id: "z7", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 2, col: 3 }, { row: 3, col: 3 }] }
    ]
  },
  {
    id: "w1-l7",
    worldId: "world1",
    size: 4,
    elements: ["Wind", "Earth", "Fire", "Water"],
    canonicalSolution: [
      ["Wind", "Water", "Fire", "Earth"],
      ["Earth", "Fire", "Wind", "Water"],
      ["Fire", "Earth", "Water", "Wind"],
      ["Water", "Wind", "Earth", "Fire"]
    ],
    starThresholds: { three: 90, two: 180 },
    zones: [
      { id: "z1", recipeName: "Storm", ingredients: ["Wind", "Fire", "Water"], cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }] },
      { id: "z2", recipeName: "Sand", ingredients: ["Wind", "Earth", "Fire"], cells: [{ row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 }] },
      { id: "z3", recipeName: "Clay", ingredients: ["Earth", "Fire", "Water"], cells: [{ row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 2 }] },
      { id: "z4", recipeName: "Life", ingredients: ["Wind", "Earth", "Water"], cells: [{ row: 3, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 }] },
      { id: "z5", recipeName: "Earth", ingredients: ["Earth"], cells: [{ row: 0, col: 3 }] },
      { id: "z6", recipeName: "Water", ingredients: ["Water"], cells: [{ row: 1, col: 3 }] },
      { id: "z7", recipeName: "Wind", ingredients: ["Wind"], cells: [{ row: 2, col: 3 }] },
      { id: "z8", recipeName: "Fire", ingredients: ["Fire"], cells: [{ row: 3, col: 3 }] }
    ]
  },
  {
    id: "w1-l8",
    worldId: "world1",
    size: 4,
    elements: ["Wind", "Earth", "Fire", "Water"],
    canonicalSolution: [
      ["Fire", "Wind", "Water", "Earth"],
      ["Water", "Earth", "Fire", "Wind"],
      ["Wind", "Fire", "Earth", "Water"],
      ["Earth", "Water", "Wind", "Fire"]
    ],
    starThresholds: { three: 95, two: 190 },
    zones: [
      { id: "z1", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }] },
      { id: "z2", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 0, col: 2 }, { row: 0, col: 3 }] },
      { id: "z3", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 1, col: 1 }, { row: 1, col: 2 }] },
      { id: "z4", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 1, col: 0 }, { row: 1, col: 3 }] },
      { id: "z5", recipeName: "Steam", ingredients: ["Fire", "Water"], cells: [{ row: 2, col: 0 }, { row: 2, col: 1 }] },
      { id: "z6", recipeName: "Dust", ingredients: ["Wind", "Earth"], cells: [{ row: 2, col: 2 }, { row: 2, col: 3 }] },
      { id: "z7", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 3, col: 0 }, { row: 3, col: 1 }] },
      { id: "z8", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 3, col: 2 }, { row: 3, col: 3 }] }
    ]
  },
  {
    id: "w1-l9",
    worldId: "world1",
    size: 4,
    elements: ["Wind", "Earth", "Fire", "Water"],
    canonicalSolution: [
      ["Earth", "Water", "Wind", "Fire"],
      ["Fire", "Wind", "Water", "Earth"],
      ["Water", "Earth", "Fire", "Wind"],
      ["Wind", "Fire", "Earth", "Water"]
    ],
    starThresholds: { three: 100, two: 200 },
    zones: [
      { id: "z1", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }] },
      { id: "z2", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 0, col: 2 }, { row: 0, col: 3 }] },
      { id: "z3", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 1, col: 0 }, { row: 1, col: 1 }] },
      { id: "z4", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 1, col: 2 }, { row: 1, col: 3 }] },
      { id: "z5", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 2, col: 0 }, { row: 2, col: 1 }] },
      { id: "z6", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 2, col: 2 }, { row: 2, col: 3 }] },
      { id: "z7", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 3, col: 0 }, { row: 3, col: 1 }] },
      { id: "z8", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 3, col: 2 }, { row: 3, col: 3 }] }
    ]
  },
  {
    id: "w1-l10",
    worldId: "world1",
    size: 4,
    elements: ["Wind", "Earth", "Fire", "Water"],
    canonicalSolution: [
      ["Wind", "Fire", "Water", "Earth"],
      ["Water", "Earth", "Wind", "Fire"],
      ["Earth", "Water", "Fire", "Wind"],
      ["Fire", "Wind", "Earth", "Water"]
    ],
    starThresholds: { three: 105, two: 210 },
    zones: [
      { id: "z1", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }] },
      { id: "z2", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 1, col: 0 }, { row: 1, col: 1 }] },
      { id: "z3", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 0, col: 2 }, { row: 1, col: 2 }] },
      { id: "z4", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 0, col: 3 }, { row: 1, col: 3 }] },
      { id: "z5", recipeName: "Mud", ingredients: ["Earth", "Water"], cells: [{ row: 2, col: 0 }, { row: 2, col: 1 }] },
      { id: "z6", recipeName: "Lightning", ingredients: ["Wind", "Fire"], cells: [{ row: 3, col: 0 }, { row: 3, col: 1 }] },
      { id: "z7", recipeName: "Lava", ingredients: ["Earth", "Fire"], cells: [{ row: 2, col: 2 }, { row: 3, col: 2 }] },
      { id: "z8", recipeName: "Ice", ingredients: ["Wind", "Water"], cells: [{ row: 2, col: 3 }, { row: 3, col: 3 }] }
    ]
  }
];
