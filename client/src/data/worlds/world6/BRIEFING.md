# Alchegrid — World 6 AI Generation Briefing

## Overview
Generate all content for **World 6** of Alchegrid: elements, recipes, and 30 puzzle levels.
This is a **9×9 Latin-square + zone-recipe** puzzle game.

## What You Must Deliver

1. **9 element names** (the world's theme)
2. **Recipes** — named combinations of 2–9 elements
3. **30 puzzle levels** in the exact JSON format below

---

## Grid Rules (CRITICAL)

**Rule 1 — Latin Square:**
- Every ROW must contain each of the 9 elements exactly once
- Every COLUMN must contain each of the 9 elements exactly once

**Rule 2 — Zone Recipes:**
- The grid is divided into non-overlapping zones covering all 81 cells
- Each zone's cells must contain elements that exactly match the zone's ingredient list
- Each ingredient appears exactly once in the zone

**Rule 3 — Contiguous Zones:**
- All cells in a zone must be connected horizontally or vertically (no diagonal)

---

## TypeScript Types

```typescript
type CellCoord = { row: number; col: number };  // 0-indexed, 0 to 8

type Zone = {
  id: string;            // "z1", "z2", ... per level
  recipeName: string;
  ingredients: string[]; // exact elements in zone cells
  cells: CellCoord[];
};

type Level = {
  id: string;                     // "w6-l01" to "w6-l30"
  worldId: "world6";
  size: 9;
  elements: string[];             // the 9 world elements, same order every level
  zones: Zone[];                  // covers all 81 cells
  canonicalSolution: string[][];  // [row][col], 9×9 valid Latin square
  starThresholds: { three: number; two: number }; // milliseconds
};
```

---

## Theme & Elements

Choose a NEW theme distinct from Worlds 1–5. Suggestions:
- **Alchemy**: Mercury, Sulfur, Salt, Gold, Silver, Lead, Iron, Copper, Tin
- **Weather**: Rain, Snow, Wind, Thunder, Fog, Hail, Sun, Cloud, Frost
- **Ancient**: Stone, Wood, Bone, Clay, Reed, Flint, Hide, Ash, Sand
- **Quantum**: Quark, Lepton, Boson, Gluon, Photon, Neutron, Proton, Electron, Higgs

All 9 elements must be single or short compound words. Fill `WORLD6_ELEMENTS`.

---

## Recipes

Minimum 2 recipes per size (2 through 9) = at least 16 recipes. 35+ is ideal.

Rules:
- Each recipe ingredient set is unique (no duplicate ingredient combinations)
- All ingredients must be from the 9 world elements
- Recipe names are thematic

Fill `WORLD6_RECIPES`.

---

## Level Generation Method

### Step 1 — 9×9 Latin Square
Build `canonicalSolution[9][9]`: every row and column is a permutation of all 9 elements.

Cyclic base example:
```
Row i: element[(i + j) mod 9] at column j
```
Then shuffle rows, shuffle columns, remap element indices.

### Step 2 — Partition into Contiguous Zones
Divide all 81 cells into contiguous groups.

**Difficulty:**
| Levels   | Zone Sizes       |
|----------|-----------------|
| l01–l08  | Mostly 2–3 cells |
| l09–l16  | Mix of 2–4 cells |
| l17–l23  | Mix of 3–5 cells |
| l24–l30  | Mix of 4–8 cells |

### Step 3 — Match Zones to Recipes
For each zone: look up elements from `canonicalSolution` at those cells → find recipe with exactly that ingredient set.

### Step 4 — Star Thresholds
```
l01–l08:  { three: 150000, two: 300000 }
l09–l16:  { three: 180000, two: 360000 }
l17–l23:  { three: 210000, two: 420000 }
l24–l30:  { three: 240000, two: 480000 }
```

---

## Output Format Example

```typescript
{
  "id": "w6-l01",
  "worldId": "world6",
  "size": 9,
  "elements": ["E1","E2","E3","E4","E5","E6","E7","E8","E9"],
  "zones": [
    {
      "id": "z1",
      "recipeName": "SomeRecipe",
      "ingredients": ["E1","E2"],
      "cells": [{"row":0,"col":0},{"row":0,"col":1}]
    }
    // ... all 81 cells covered
  ],
  "canonicalSolution": [
    ["E1","E2","E3","E4","E5","E6","E7","E8","E9"],
    // ... 9 rows total
  ],
  "starThresholds": {"three":150000,"two":300000}
}
```

---

## Validation Checklist
- [ ] 9 rows × 9 cols, every row and column is a permutation of all 9 elements
- [ ] All 81 cells covered by exactly one zone
- [ ] All zones are contiguous
- [ ] Zone ingredients match canonical solution cells exactly
- [ ] IDs: "w6-l01" to "w6-l30", zone ids "z1"... per level

## Where to Put Output
1. `config.ts` → `WORLD6_ELEMENTS` and `WORLD6_RECIPES`
2. `levels.ts` → `WORLD6_LEVELS`
