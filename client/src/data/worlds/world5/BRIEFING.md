# Alchegrid — World 5 AI Generation Briefing

## Overview
Generate all content for **World 5** of Alchegrid: elements, recipes, and 30 puzzle levels.
This is an 8×8 Latin-square + zone-recipe puzzle game.

## What You Must Deliver

1. **8 element names** (the world's theme)
2. **Recipes** — named combinations of 2–8 elements
3. **30 puzzle levels** in the exact JSON format below

---

## Grid Rules (CRITICAL — read carefully)

Each level is an **8×8 grid** where players place 8 elements:

**Rule 1 — Latin Square:**
- Every ROW must contain each of the 8 elements exactly once
- Every COLUMN must contain each of the 8 elements exactly once

**Rule 2 — Zone Recipes:**
- The grid is divided into non-overlapping zones
- Every cell belongs to exactly one zone
- Each zone has a `recipeName` and an `ingredients` list
- The elements placed in a zone's cells must EXACTLY match the zone's ingredients
  (each ingredient appears exactly once across the zone's cells, in any order)

**Rule 3 — Contiguous Zones:**
- All cells in a zone must be connected (adjacent horizontally or vertically)
- No diagonal adjacency

---

## TypeScript Types

```typescript
type CellCoord = { row: number; col: number };  // row/col are 0-indexed (0 to 7)

type Zone = {
  id: string;            // "z1", "z2", "z3", ... (sequential per level)
  recipeName: string;    // must match a key in your recipes
  ingredients: string[]; // the exact elements that fill this zone's cells
  cells: CellCoord[];    // the grid cells belonging to this zone
};

type Level = {
  id: string;                        // "w5-l01" through "w5-l30"
  worldId: "world5";                 // always "world5"
  size: 8;                           // always 8
  elements: string[];                // the 8 world elements, same order every level
  zones: Zone[];                     // all zones — must cover all 64 cells
  canonicalSolution: string[][];     // [row][col], 8 rows × 8 cols, valid Latin square
  starThresholds: {
    three: number;   // milliseconds for 3-star (e.g. 120000 = 2 minutes)
    two: number;     // milliseconds for 2-star (e.g. 240000 = 4 minutes)
  };
};
```

---

## Theme & Elements

Choose a theme for World 5. Suggested themes:
- **Cosmos**: Void, Star, Rock, Ice, Plasma, Dust, Light, Dark
- **Ocean**: Wave, Coral, Sand, Shell, Current, Depth, Salt, Pearl
- **Biology**: Cell, Bone, Blood, Nerve, Muscle, Fat, Skin, Fluid
- **Mythology**: Fire, Storm, Earth, Sea, Sky, Shadow, Dream, Spirit

Pick ONE theme. Name all 8 elements. They must be single words or short compound words.
Fill them into `config.ts → WORLD5_ELEMENTS`.

---

## Recipes

Define at least 2 recipes for each zone size (2 through 8).
That is at minimum: 2+2+2+2+2+2+2 = 14 recipes. More is better (30+ is ideal for variety).

Each recipe:
- Has a unique name thematic to the world
- Has 2–8 ingredients, all from the 8 world elements
- Each ingredient appears at most once per recipe
- No two recipes can have the exact same set of ingredients

Format:
```
"RecipeName": ["ElementA", "ElementB", ...]
```

Fill into `config.ts → WORLD5_RECIPES`.

---

## Level Generation Method

### Step 1 — Build a valid 8×8 Latin Square

Generate `canonicalSolution[8][8]` where:
- Every row is a permutation of all 8 elements
- Every column is a permutation of all 8 elements

Simple approach: start with a cyclic shift base, then shuffle rows, shuffle columns, remap elements.

Example base (using indices 0–7):
```
Row 0: [0,1,2,3,4,5,6,7]
Row 1: [1,2,3,4,5,6,7,0]
Row 2: [2,3,4,5,6,7,0,1]
...
Row 7: [7,0,1,2,3,4,5,6]
```
Then: shuffle rows, shuffle columns, then replace index i with elements[permutation[i]].

### Step 2 — Partition into Contiguous Zones

Divide all 64 cells (rows 0–7, cols 0–7) into groups.
- Each group must be contiguous (cells connected H/V)
- Zone size determines recipe size

**Difficulty progression:**
| Levels | Zone Sizes | Difficulty |
|--------|-----------|------------|
| l01–l08 | Mostly 2–3 cells | Easy |
| l09–l16 | Mix of 2–4 cells | Medium |
| l17–l23 | Mix of 3–5 cells | Hard |
| l24–l30 | Mix of 4–7 cells | Expert |

### Step 3 — Match Zones to Recipes

For each zone group:
1. Look at what elements are in those cells in `canonicalSolution`
2. The set of those elements = the zone's `ingredients`
3. Find a recipe in WORLD5_RECIPES with exactly that ingredient set
4. If none exists, adjust your partition or create a new recipe

### Step 4 — Set Star Thresholds

```
l01–l08:  { three: 120000, two: 240000 }   // 2min / 4min
l09–l16:  { three: 150000, two: 300000 }   // 2.5min / 5min
l17–l23:  { three: 180000, two: 360000 }   // 3min / 6min
l24–l30:  { three: 210000, two: 420000 }   // 3.5min / 7min
```

---

## Output Format Example

```typescript
{
  "id": "w5-l01",
  "worldId": "world5",
  "size": 8,
  "elements": ["Void","Star","Rock","Ice","Plasma","Dust","Light","Dark"],
  "zones": [
    {
      "id": "z1",
      "recipeName": "Nebula",
      "ingredients": ["Void","Star"],
      "cells": [{"row":0,"col":0},{"row":0,"col":1}]
    },
    {
      "id": "z2",
      "recipeName": "Comet",
      "ingredients": ["Rock","Ice"],
      "cells": [{"row":0,"col":2},{"row":1,"col":2}]
    }
    // ... continue until all 64 cells covered
  ],
  "canonicalSolution": [
    ["Void","Star","Rock","Ice","Plasma","Dust","Light","Dark"],
    ["Star","Rock","Ice","Plasma","Dust","Light","Dark","Void"],
    ["Rock","Ice","Plasma","Dust","Light","Dark","Void","Star"],
    ["Ice","Plasma","Dust","Light","Dark","Void","Star","Rock"],
    ["Plasma","Dust","Light","Dark","Void","Star","Rock","Ice"],
    ["Dust","Light","Dark","Void","Star","Rock","Ice","Plasma"],
    ["Light","Dark","Void","Star","Rock","Ice","Plasma","Dust"],
    ["Dark","Void","Star","Rock","Ice","Plasma","Dust","Light"]
  ],
  "starThresholds": {"three":120000,"two":240000}
}
```

---

## Validation Checklist

Before submitting, verify each level:
- [ ] `canonicalSolution` has exactly 8 rows, each with exactly 8 elements
- [ ] Every row in `canonicalSolution` is a permutation of all 8 elements
- [ ] Every column in `canonicalSolution` is a permutation of all 8 elements
- [ ] All 64 cells (row 0–7, col 0–7) appear in exactly one zone
- [ ] Each zone's cells are contiguous (connected H/V)
- [ ] Each zone's `ingredients` exactly matches the elements at those cells in `canonicalSolution`
- [ ] Level ids run "w5-l01" through "w5-l30"
- [ ] Zone ids are "z1", "z2", ... per level (reset each level)

---

## Where to Put the Output

Fill in:
1. `config.ts` — populate `WORLD5_ELEMENTS` and `WORLD5_RECIPES`
2. `levels.ts` — populate `WORLD5_LEVELS` array with all 30 levels
