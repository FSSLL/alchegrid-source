# Alchegrid — World 7 AI Generation Briefing

## Overview
Generate all content for **World 7** of Alchegrid: elements, recipes, and 30 puzzle levels.
This is a **10×10 Latin-square + zone-recipe** puzzle game.

## What You Must Deliver

1. **10 element names** (the world's theme)
2. **Recipes** — named combinations of 2–10 elements
3. **30 puzzle levels** in the exact JSON format below

---

## Grid Rules (CRITICAL)

**Rule 1 — Latin Square:**
- Every ROW must contain each of the 10 elements exactly once
- Every COLUMN must contain each of the 10 elements exactly once

**Rule 2 — Zone Recipes:**
- The grid is divided into non-overlapping zones covering all 100 cells
- Each zone's cells must contain elements that exactly match the zone's ingredient list
- Each ingredient appears exactly once in the zone

**Rule 3 — Contiguous Zones:**
- All cells in a zone must be connected horizontally or vertically (no diagonal)

---

## TypeScript Types

```typescript
type CellCoord = { row: number; col: number };  // 0-indexed, 0 to 9

type Zone = {
  id: string;            // "z1", "z2", ... per level
  recipeName: string;
  ingredients: string[];
  cells: CellCoord[];
};

type Level = {
  id: string;                     // "w7-l01" to "w7-l30"
  worldId: "world7";
  size: 10;
  elements: string[];             // the 10 world elements, same order every level
  zones: Zone[];                  // covers all 100 cells
  canonicalSolution: string[][];  // [row][col], 10×10 valid Latin square
  starThresholds: { three: number; two: number };
};
```

---

## Theme & Elements

Choose a NEW theme distinct from Worlds 1–6. Suggestions:
- **Dimensions**: Time, Space, Mass, Energy, Charge, Spin, Color, Flavor, Gravity, Entropy
- **Emotions**: Joy, Fear, Rage, Calm, Love, Hate, Hope, Grief, Pride, Shame
- **Celestial**: Sun, Moon, Star, Comet, Nebula, Void, Quasar, Pulsar, Aurora, Eclipse
- **Minerals**: Quartz, Feldspar, Mica, Calcite, Pyrite, Obsidian, Marble, Basalt, Granite, Jade

All 10 elements must be single or short compound words. Fill `WORLD7_ELEMENTS`.

---

## Recipes

Minimum 2 recipes per size (2 through 10) = at least 18 recipes. 40+ is ideal.

Rules:
- Each recipe ingredient set is unique
- All ingredients from the 10 world elements
- Recipe names are thematic to the world

Fill `WORLD7_RECIPES`.

---

## Level Generation Method

### Step 1 — 10×10 Latin Square
Build `canonicalSolution[10][10]`: every row and column is a permutation of all 10 elements.

Cyclic base:
```
Row i, Col j: element[(i + j) mod 10]
```
Then shuffle rows, shuffle columns, remap element indices.

### Step 2 — Partition into Contiguous Zones
Divide all 100 cells into contiguous groups.

**Difficulty:**
| Levels   | Zone Sizes         |
|----------|--------------------|
| l01–l08  | Mostly 2–3 cells   |
| l09–l16  | Mix of 2–4 cells   |
| l17–l23  | Mix of 3–6 cells   |
| l24–l30  | Mix of 4–9 cells   |

### Step 3 — Match Zones to Recipes
For each zone: canonical elements at those cells → find recipe with that exact ingredient set.

### Step 4 — Star Thresholds
```
l01–l08:  { three: 180000, two: 360000 }
l09–l16:  { three: 210000, two: 420000 }
l17–l23:  { three: 240000, two: 480000 }
l24–l30:  { three: 270000, two: 540000 }
```

---

## Output Format Example

```typescript
{
  "id": "w7-l01",
  "worldId": "world7",
  "size": 10,
  "elements": ["E1","E2","E3","E4","E5","E6","E7","E8","E9","E10"],
  "zones": [
    {
      "id": "z1",
      "recipeName": "SomeRecipe",
      "ingredients": ["E1","E2"],
      "cells": [{"row":0,"col":0},{"row":0,"col":1}]
    }
    // ... all 100 cells covered
  ],
  "canonicalSolution": [
    ["E1","E2","E3","E4","E5","E6","E7","E8","E9","E10"],
    // ... 10 rows total
  ],
  "starThresholds": {"three":180000,"two":360000}
}
```

---

## Validation Checklist
- [ ] 10 rows × 10 cols, every row and column is a permutation of all 10 elements
- [ ] All 100 cells covered by exactly one zone
- [ ] All zones are contiguous
- [ ] Zone ingredients match canonical solution cells exactly
- [ ] IDs: "w7-l01" to "w7-l30"

## Where to Put Output
1. `config.ts` → `WORLD7_ELEMENTS` and `WORLD7_RECIPES`
2. `levels.ts` → `WORLD7_LEVELS`
