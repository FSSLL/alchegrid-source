# Alchegrid — Master the Elements. Conquer the Grid.

## Overview
A strategic elemental puzzle game where logic, geometry, and alchemy combine. Players place elemental tiles on an NxN grid satisfying Latin-square rules and zone recipe requirements. 240 campaign levels across 8 worlds, 70 hardcore levels, community builder, and combination catalog.

## Brand Identity
- Name: **Alchegrid** (Alchemy + Grid)
- Tagline: "Master the Elements. Conquer the Grid."
- Primary Accent: Deep ember orange (#ff6a00)
- Secondary Accent: Electric blue (#3aa7ff)
- Dark mode: Charcoal to midnight blue gradient
- Logo: "ALCHE" warm-toned, "GRID" cool-toned, letter-spaced
- Hardcore title: "ALCHEGRID: HARDCORE — One Run. Three Mistakes. No Mercy."

## Architecture
- **Fullstack**: React + TypeScript frontend, Express + Drizzle ORM + PostgreSQL backend
- **Routing**: wouter (Home → WorldSelect → WorldLevels → Settings → Game)
- **Drag & Drop**: @dnd-kit/core
- **Animations**: framer-motion
- **Styling**: Tailwind CSS + shadcn/ui

## Navigation Flow
```
Home (/) → WorldSelect (/worlds) → WorldLevels (/worlds/:worldNumber) → Game (/game/:globalLevel)
Home (/) → Settings (/settings) [code redemption]
```

## Progress System
- `progressIndex` in playerStore (persisted localStorage)
- `starsByLevel` tracks best star rating per global level (persisted)
- Global level mapping: W1=1..30, W2=31..60, W3=61..90, W4=91..120, W5=121..150, W6=151..180, W7=181..210, W8=211..240
- Level unlock: globalLevel <= progressIndex + 1
- Replay: any globalLevel <= progressIndex

## Level Generation
- Latin square uses 4 strategies (cyclic, multiplicative, transposed cyclic, transposed multiplicative) + random row/col/symbol permutations
- Zone partitioning: 4 cell-ordering strategies (random, center-out, diagonal, outside-in) + 3 shape modes (blob, snake/L-shape, mixed)
- Size distributions scale with difficulty: easy=2-3 cells, medium=2-4, hard=3-5, expert=3-6
- Seed formula: `(worldNum * 1000) + levelInWorld * 37 + (levelInWorld²) % 97`
- `allLevels.ts` is pre-generated from `levelGenerator.ts` — must regenerate after generator changes

## Star Thresholds
Per-level thresholds are defined in `allLevels.ts` data. Each level has `starThresholds.three` and `starThresholds.two` (in seconds).

## Gift Code System
- 301 codes stored as SHA-256 hashes in `client/src/lib/giftCodes.ts` (actual codes not in source)
- Redeemed codes tracked in `playerStore.redeemedCodes` (persisted)
- Each code redeemable only once
- Tier A (H1-...): 100 codes, 1 hint each
- Tier B (H2-...): 100 codes, 2 hints each
- Tier C (H3-...): 100 codes, 3 hints each
- Master code: activates `unlimitedHints` flag

## Community System
- Level builder: `/community` (Make Level tab) → setup elements/size → draw zones → test play → publish
- Explore & play: `/community` (Explore tab) → browse published levels → play
- Test play: `/community/test` — full Game component, auto-saves solution on win
- Community play: `/community/play/:levelId` — plays published community levels
- Data stored in `communityStore.ts` (Zustand + localStorage persist, key: `elemental-community-storage`, version: 5)
- **GitHub-backed sharing**: Levels published instantly to `alchegrid-community` repo on GitHub
- **Auto-refresh**: Fetches new community levels every 3 minutes (server-side cache)
- **Rate limit fallback**: If GitHub rate-limits, uploads queue server-side and drain 60/hour
- **Server routes**: `/api/community/init`, `/api/community/publish`, `/api/community/levels`, `/api/community/levels/:id`, `/api/community/status`
- **GitHub client**: `server/github.ts` uses Replit GitHub integration (Octokit, OAuth tokens via connector)

## Endless Mode
- Infinite adaptive-difficulty puzzle mode with score-based leaderboard
- Starts at 4×4, adapts based on player skill (solve time + mistakes)
- Skill tracker: rolling window of last 5 solve times and mistakes
- Grid upgrade: automatically moves to harder grids when skill score > 0.6 (or after 15 levels at same grid)
- Scoring: base points (4×4=100, 5×5=200, 6×6=300, 7×7=500) × speed multiplier (0.5–3.0) - mistake penalty (5 pts each)
- No lives system — mistakes just cost score points
- 60-second inactivity timeout ends run
- Surrender available anytime
- Score can go negative (no floor) — but negative scores cannot be submitted to leaderboard
- Leaderboard stored in PostgreSQL database (shared across all players)
- Leaderboard sorted by total score, then fewer mistakes, then less time
- Run state is in-memory only (refresh = reset)
- Routes: `/endless` (start + leaderboard), `/endless/play` (active game)
- API: `GET /api/leaderboard/endless`, `POST /api/leaderboard/endless`
- Key files: `endlessStore.ts`, `endlessLevels.ts`, `Endless.tsx`, `EndlessGame.tsx`

## Hardcore Mode
- 70 levels using campaign world elements & recipes:
  - L1-10: 4×4 (W1 Nature), ramping difficulty
  - L11-20: 5×5 (W2 Materials), ramping difficulty
  - L21-30: Mixed 4×4/5×5, hard configurations
  - L31-40: 6×6 (W3 Machines), ramping difficulty
  - L41-50: Mixed 5×5/6×6, hard configurations
  - L51-60: 7×7 (W4 Chemistry), ramping difficulty
  - L61-70: Mixed 6×6/7×7, maximum difficulty
- 3 lives total — wrong placement costs 1 life, 0 lives = game over
- No hints, no level selection — sequential progression only
- 60-second inactivity timeout ends run
- Surrender button available anytime
- Run state is in-memory only (anti-cheat: refresh = reset)
- Leaderboard stored in PostgreSQL database (shared across all players, sorted by level reached, then time)
- Levels use procedurally generated Latin squares and zones (seeded per level number)
- Routes: `/hardcore` (start + leaderboard), `/hardcore/play` (active game)
- API: `GET /api/leaderboard/hardcore`, `POST /api/leaderboard/hardcore`

## Tutorial System
- Route: `/tutorial` — text slides (6 steps) then standalone practice level
- Practice level: copy of level 4 (4x4, tutorial-practice ID, worldId=tutorial)
- 7 action-based tip steps with floating narrow cards (max-w 260px) + bouncing amber arrows
- Tips positioned near what they teach: above-inventory, above-board, below-board, over-board-topleft, over-board-top, over-board
- Step 6 (conflicts): auto-places two Fire in same row to show red conflict, tap anywhere to dismiss
- Step 7 (timer): floating card under timer with arrow pointing up, auto-dismisses after 4s
- Tutorial popup on home page with "Don't show again" checkbox (persisted via playerStore)

## Drag & Drop Behavior
- Elements placed by dragging from inventory onto board cells only (no click-to-place)
- Collision detection: `pointerWithin` (pointer must be inside the cell droppable area)
- Drag from board cell outside board = element removed and returned to inventory
- Drag from inventory outside board = no action (element stays in inventory)
- No TrashZone/recycle bin — dragging out of board is the removal mechanic

## Key Files
- `client/src/App.tsx` - Routes
- `client/src/pages/Home.tsx` - Landing page with Play button + Community link
- `client/src/pages/WorldSelect.tsx` - World selection (Worlds 1-4 + World 5 Coming Soon)
- `client/src/pages/WorldLevels.tsx` - Level grid (30 buttons with star ratings)
- `client/src/pages/Game.tsx` - Main game with DnD, win overlay, star display (supports community levels via props)
- `client/src/pages/Settings.tsx` - Settings with gift code redemption
- `client/src/pages/Community.tsx` - Community hub (Explore/Build tabs)
- `client/src/pages/CommunityBuilder.tsx` - Level builder UI (3-step: setup/zones/publish)
- `client/src/pages/CommunityExplore.tsx` - Browse & play community levels
- `client/src/pages/CommunityPlay.tsx` - Play a specific community level
- `client/src/pages/CommunityTest.tsx` - Test play for draft levels
- `client/src/pages/Catalog.tsx` - Combination catalog (all worlds + recipes)
- `client/src/pages/Hardcore.tsx` - Hardcore mode hub (start screen + leaderboard)
- `client/src/pages/HardcoreGame.tsx` - Active hardcore game (DnD, mistake tracking, auto-advance)
- `client/src/store/gameStore.ts` - Game state (board, timer, conflicts)
- `client/src/store/playerStore.ts` - Player state (coins, hints, progressIndex, starsByLevel, redeemedCodes, unlimitedHints)
- `client/src/lib/levelRegistry.ts` - Global level lookup from ALL_LEVELS
- `client/src/lib/giftCodes.ts` - SHA-256 encrypted gift code registry
- `client/src/data/allLevels.ts` - All 240 levels (W1–W8, 30 per world) with solutions, zones, star thresholds
- `client/src/data/hardcoreLevels.ts` - 70 hardcore levels (procedural generation + caching)
- `client/src/store/hardcoreStore.ts` - Hardcore run state (in-memory) + leaderboard (localStorage)
- `client/src/pages/Endless.tsx` - Endless mode hub (start screen + leaderboard)
- `client/src/pages/EndlessGame.tsx` - Active endless game (DnD, adaptive difficulty, score tracking)
- `client/src/store/endlessStore.ts` - Endless run state (in-memory) + leaderboard (localStorage)
- `client/src/data/endlessLevels.ts` - Endless level generation (adaptive grid size + difficulty)
- `client/src/components/game/ElementIcon.tsx` - PNG icons (W1) + emoji fallback (W2-4)
- `client/src/components/game/Board.tsx` - Responsive grid (cellSize scales with grid size)
- `client/src/components/game/TopBar.tsx` - Timer, stars, hints (uses level thresholds)
- `client/src/engine/validators.ts` - Latin-square + zone validation

## Worlds
1. Nature Lab (4×4, Air/Earth/Fire/Water) — 30 levels, 11 recipes
2. Materials Workshop (5×5, Wood/Metal/Glass/Rubber/Plastic) — 30 levels, 24 recipes
3. Machines & Power (6×6, Metal/Rubber/Plastic/Glass/Electricity/Fuel) — 30 levels, 54 unique recipes
4. Chemistry Lab (7×7, Water/Heat/Gas/Carbon/Metal/Acid/Base) — 30 levels, 60 recipes
5–8. Quantum Realm, Biology Lab, Civilization, Cosmos — 30 levels each, 45/57/77/76 recipes

## Recipe Catalog Integrity
- W3: 54 unique recipes (6 structural duplicates were removed; all share identical ingredient sets due to 6-element Latin-square constraints)
- W4: 60 recipes (renamed duplicate "Pigment"→"Tarnish" for Carbon+Metal+Acid; removed duplicate "Slurry" entry)
- W8: 76 recipes (renamed duplicate "Heat Death"→"Entropy" for the 6-ingredient version; 10-ingredient "Heat Death" retained)
- Zone.recipeName is `string | null` — null zones display ingredient list as fallback in the hint tooltip
- allLevels.ts is pre-generated; must regenerate when levelGenerator.ts WORLD_RECIPES changes

## Element Icons
- World 1: Individual PNG assets via `@assets/` alias (Air, Earth, Fire, Water + combos)
- Worlds 2-4: Emoji-based icons as placeholder (wood, metal, glass, rubber, plastic, electricity, fuel, heat, gas, carbon, acid, base)
- User plans to provide PNG icons for remaining elements later
