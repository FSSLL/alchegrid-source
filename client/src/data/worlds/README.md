# Alchegrid — Future Worlds Staging Area

This folder holds all content for Worlds 5–8 in staging.
**Nothing here is wired into the game yet.**
When you're ready to activate a world, tell the dev agent to "activate world X".

---

## Folder Structure

```
worlds/
  world5/
    BRIEFING.md    ← Full instructions for AI agent to generate content
    config.ts      ← WORLD5_ELEMENTS + WORLD5_RECIPES (fill this first)
    levels.ts      ← WORLD5_LEVELS array (30 levels, fill this second)

  world6/
    BRIEFING.md
    config.ts
    levels.ts

  world7/
    BRIEFING.md
    config.ts
    levels.ts

  world8/
    BRIEFING.md
    config.ts
    levels.ts
```

---

## World Specs

| World | Grid  | Elements | Levels | Status            |
|-------|-------|----------|--------|-------------------|
| W1    | 4×4   | 4        | 30     | ✅ Live            |
| W2    | 5×5   | 5        | 30     | ✅ Live            |
| W3    | 6×6   | 6        | 30     | ✅ Live            |
| W4    | 7×7   | 7        | 30     | ✅ Live            |
| W5    | 8×8   | 8        | 30     | ✅ Live            |
| W6    | 9×9   | 9        | 30     | ✅ Live            |
| W7    | 10×10 | 10       | 30     | ✅ Live            |
| W8    | 11×11 | 11       | 30     | ✅ Live            |

---

## How to Use the Briefings

1. Open the `BRIEFING.md` for the world you're generating
2. Copy the entire file contents
3. Paste into your AI agent with the instruction: "Generate all content for this world"
4. The AI agent fills `config.ts` (elements + recipes) and `levels.ts` (30 levels)
5. Share the filled files back here
6. Tell the dev agent: "activate world X" — it will wire everything into the game

---

## What "Activate World X" Does (for dev agent)

When a world's content is ready, the dev agent will:
1. Add `WORLDX_ELEMENTS` and `WORLDX_RECIPES` to `levelGenerator.ts`
2. Append `WORLDX_LEVELS` to `allLevels.ts`
3. Add the world to the `WORLDS` array in `worldRegistry.ts`
4. Update the icon map in `ElementIcon.tsx` for new elements
5. Update `levelRegistry.ts` global level count
6. Mark the world as live in this README
