# Alchegrid — World 8 AI Generation Briefing

## Overview
Generate all content for **World 8** of Alchegrid: elements, recipes, and 30 puzzle levels.
This is an **11×11 Latin-square + zone-recipe** puzzle game.
World 8 is the FINAL world — the ultimate challenge.

## What You Must Deliver

1. **11 element names** (the world's theme)
2. **Recipes** — named combinations of 2–11 elements
3. **30 puzzle levels** in the exact JSON format below

---

## Grid Rules (CRITICAL)

**Rule 1 — Latin Square:**
- Every ROW must contain each of the 11 elements exactly once
- Every COLUMN must contain each of the 11 elements exactly once

**Rule 2 — Zone Recipes:**
- The grid is divided into non-overlapping zones covering all 121 cells
- Each zone's cells must contain elements that exactly match the zone's ingredient list
- Each ingredient appears exactly once in the zone

**Rule 3 — Contiguous Zones:**
- All cells in a zone must be connected horizontally or vertically (no diagonal)

---

## TypeScript Types

```typescript
type CellCoord = { row: number; col: number };  // 0-indexed, 0 to 10

type Zone = {
  id: string;            // "z1", "z2", ... per level
  recipeName: string;
  ingredients: string[];
  cells: CellCoord[];
};

type Level = {
  id: string;                     // "w8-l01" to "w8-l30"
  worldId: "world8";
  size: 11;
  elements: string[];             // the 11 world elements, same order every level
  zones: Zone[];                  // covers all 121 cells
  canonicalSolution: string[][];  // [row][col], 11×11 valid Latin square
  starThresholds: { three: number; two: number };
};
```

---

## Theme & Elements

World 8 is the FINAL world — the theme should feel epic and conclusive.
Suggestions:
- **Transcendence**: Soul, Mind, Body, Will, Void, Dream, Echo, Truth, Chaos, Order, Fate
- **Primordial**: Dawn, Dusk, Storm, Tide, Flame, Stone, Root, Sky, Blood, Bone, Breath
- **Cosmic End**: Entropy, Nova, Abyss, Rift, Core, Halo, Flux, Surge, Decay, Bloom, Apex

All 11 elements must be single or short compound words. Fill `WORLD8_ELEMENTS`.

---

## Recipes

Minimum 2 recipes per size (2 through 11) = at least 20 recipes. 45+ is ideal for variety.
World 8 should have especially dramatic recipe names that feel like ultimate combinations.

Rules:
- Each recipe ingredient set is unique
- All ingredients from the 11 world elements
- Recipe names feel epic/final (e.g. "Singularity", "Genesis", "Oblivion")

Fill `WORLD8_RECIPES`.

---

## Level Generation Method

### Step 1 — 11×11 Latin Square
Build `canonicalSolution[11][11]`: every row and column is a permutation of all 11 elements.
Note: 11 is prime, so cyclic construction always works:
```
Row i, Col j: element[(i + j) mod 11]
```
Then shuffle rows, shuffle columns, remap element indices.

### Step 2 — Partition into Contiguous Zones
Divide all 121 cells into contiguous groups.

**Difficulty (World 8 is harder throughout):**
| Levels   | Zone Sizes          |
|----------|---------------------|
| l01–l08  | Mostly 2–4 cells    |
| l09–l16  | Mix of 3–5 cells    |
| l17–l23  | Mix of 4–7 cells    |
| l24–l30  | Mix of 5–10 cells   |

### Step 3 — Match Zones to Recipes
For each zone: canonical elements at those cells → find recipe with that exact ingredient set.

### Step 4 — Star Thresholds (generous for final world)
```
l01–l08:  { three: 210000, two: 420000 }
l09–l16:  { three: 240000, two: 480000 }
l17–l23:  { three: 270000, two: 540000 }
l24–l30:  { three: 300000, two: 600000 }
```

---

## Output Format Example

```typescript
{
  "id": "w8-l01",
  "worldId": "world8",
  "size": 11,
  "elements": ["E1","E2","E3","E4","E5","E6","E7","E8","E9","E10","E11"],
  "zones": [
    {
      "id": "z1",
      "recipeName": "Singularity",
      "ingredients": ["E1","E2"],
      "cells": [{"row":0,"col":0},{"row":0,"col":1}]
    }
    // ... all 121 cells covered
  ],
  "canonicalSolution": [
    ["E1","E2","E3","E4","E5","E6","E7","E8","E9","E10","E11"],
    // ... 11 rows total
  ],
  "starThresholds": {"three":210000,"two":420000}
}
```

---

## Validation Checklist
- [ ] 11 rows × 11 cols, every row and column is a permutation of all 11 elements
- [ ] All 121 cells covered by exactly one zone
- [ ] All zones are contiguous
- [ ] Zone ingredients match canonical solution cells exactly
- [ ] IDs: "w8-l01" to "w8-l30"

## Where to Put Output
1. `config.ts` → `WORLD8_ELEMENTS` and `WORLD8_RECIPES`
2. `levels.ts` → `WORLD8_LEVELS`
