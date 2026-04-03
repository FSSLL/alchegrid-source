import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Play, Upload, AlertCircle, CheckCircle2, Edit2, X, Info, Check } from "lucide-react";
import { useCommunityStore, getFilteredRecipes, deriveElements, validateLevelDraft, isAdjacentToZone, Recipe } from "../store/communityStore";
import { useGameStore } from "../store/gameStore";
import { ElementIcon } from "../components/game/ElementIcon";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

type BuilderStep = "setup" | "zones" | "publish";

function getMaxZoneSize(gridSize: number): number {
  if (gridSize <= 5) return 5;
  if (gridSize <= 7) return 7;
  if (gridSize === 8) return 8;
  if (gridSize === 9) return 9;
  if (gridSize === 10) return 10;
  return 11;
}

const ZONE_COLORS = [
  "bg-blue-200/60 dark:bg-blue-800/40",
  "bg-emerald-200/60 dark:bg-emerald-800/40",
  "bg-amber-200/60 dark:bg-amber-800/40",
  "bg-rose-200/60 dark:bg-rose-800/40",
  "bg-purple-200/60 dark:bg-purple-800/40",
  "bg-cyan-200/60 dark:bg-cyan-800/40",
  "bg-orange-200/60 dark:bg-orange-800/40",
  "bg-pink-200/60 dark:bg-pink-800/40",
  "bg-teal-200/60 dark:bg-teal-800/40",
  "bg-indigo-200/60 dark:bg-indigo-800/40",
  "bg-lime-200/60 dark:bg-lime-800/40",
  "bg-fuchsia-200/60 dark:bg-fuchsia-800/40",
  "bg-sky-200/60 dark:bg-sky-800/40",
  "bg-red-200/60 dark:bg-red-800/40",
  "bg-violet-200/60 dark:bg-violet-800/40",
  "bg-yellow-200/60 dark:bg-yellow-800/40",
];

export default function CommunityBuilder() {
  const {
    draft, setDraftName, setDraftSize, resetDraft,
    addCellToCurrentZone, removeCellFromCurrentZone,
    commitCurrentZone, removeZone, editZone, clearCurrentZone,
    markEdited, publishLevel,
  } = useCommunityStore();
  const { initGame } = useGameStore();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<BuilderStep>("setup");
  const [isDrawingZone, setIsDrawingZone] = useState(false);
  const [showRecipePicker, setShowRecipePicker] = useState(false);
  const [errorCell, setErrorCell] = useState<string | null>(null);

  const validation = validateLevelDraft(draft);
  const totalCells = draft.size * draft.size;
  const usedCells = draft.zones.reduce((acc, z) => acc + z.cells.length, 0) + draft.currentZoneCells.length;
  const currentElements = deriveElements(draft.zones);
  const cellCount = draft.currentZoneCells.length;
  const maxCellsForZone = Math.min(getMaxZoneSize(draft.size), draft.size);
  const availableRecipes = cellCount > 0 ? getFilteredRecipes(cellCount, draft.zones, draft.size) : [];

  const getCellZoneIndex = (r: number, c: number): number => {
    return draft.zones.findIndex(z => z.cells.some(cell => cell.row === r && cell.col === c));
  };

  const isCellInCurrentZone = (r: number, c: number): boolean => {
    return draft.currentZoneCells.some(cell => cell.row === r && cell.col === c);
  };

  const handleCellClick = (r: number, c: number) => {
    if (!isDrawingZone) return;
    if (showRecipePicker) return;

    if (isCellInCurrentZone(r, c)) {
      removeCellFromCurrentZone({ row: r, col: c });
      setErrorCell(null);
      return;
    }

    const taken = getCellZoneIndex(r, c) >= 0;
    if (taken) return;

    if (cellCount >= maxCellsForZone) {
      setErrorCell(`${r},${c}`);
      toast({
        title: "Maximum zone size reached",
        description: `You can only select up to ${maxCellsForZone} cells in a ${draft.size}×${draft.size} grid`,
        variant: "destructive",
        duration: 2500,
      });
      setTimeout(() => setErrorCell(null), 1200);
      return;
    }

    if (!isAdjacentToZone({ row: r, col: c }, draft.currentZoneCells)) {
      setErrorCell(`${r},${c}`);
      toast({
        title: "Cells must be connected",
        description: "Each cell must be adjacent to the zone",
        variant: "destructive",
        duration: 2000,
      });
      setTimeout(() => setErrorCell(null), 1200);
      return;
    }

    addCellToCurrentZone({ row: r, col: c });
    setErrorCell(null);
  };

  const handleStartZone = () => {
    clearCurrentZone();
    setIsDrawingZone(true);
    setShowRecipePicker(false);
    setErrorCell(null);
  };

  const handleFinishDrawing = () => {
    if (draft.currentZoneCells.length === 0) {
      toast({ title: "Draw zone cells", description: "Tap cells on the grid first", variant: "destructive" });
      return;
    }
    setShowRecipePicker(true);
  };

  const handlePickRecipe = (recipe: Recipe) => {
    commitCurrentZone(recipe);
    setIsDrawingZone(false);
    setShowRecipePicker(false);
    setErrorCell(null);
    markEdited();
  };

  const handleCancelZone = () => {
    clearCurrentZone();
    setIsDrawingZone(false);
    setShowRecipePicker(false);
    setErrorCell(null);
  };

  const handleTestPlay = () => {
    const elements = deriveElements(draft.zones);
    if (elements.length !== draft.size) {
      toast({
        title: "Element count mismatch",
        description: `Need exactly ${draft.size} unique elements but zones use ${elements.length}`,
        variant: "destructive"
      });
      return;
    }
    if (usedCells < totalCells) {
      toast({ title: "Cover all cells", description: "All grid cells must be assigned to zones", variant: "destructive" });
      return;
    }
    const testLevel = {
      id: "draft_test",
      worldId: "community",
      size: draft.size,
      elements,
      zones: draft.zones,
      canonicalSolution: Array(draft.size).fill(null).map(() => Array(draft.size).fill("")),
      starThresholds: { three: 60, two: 120 },
    };
    initGame(testLevel);
    setLocation("/community/test");
  };

  const handlePublish = () => {
    if (!validation.ok) return;
    const id = publishLevel();
    if (id) {
      toast({ title: "Level Published!", description: "Your level is now available for others to play." });
      setStep("setup");
    }
  };

  const handleReset = () => {
    resetDraft();
    setStep("setup");
    setIsDrawingZone(false);
    setShowRecipePicker(false);
    setErrorCell(null);
  };

  const cellSize = draft.size <= 4 ? 56 : draft.size <= 5 ? 48 : draft.size <= 6 ? 40 : draft.size <= 7 ? 36 : draft.size <= 8 ? 32 : draft.size <= 9 ? 28 : draft.size <= 10 ? 26 : 24;
  const gap = 2;

  const getZoneBorderClasses = (r: number, c: number) => {
    const zoneIdx = getCellZoneIndex(r, c);
    if (zoneIdx < 0) return "";
    const zone = draft.zones[zoneIdx];
    const inZone = (row: number, col: number) =>
      zone.cells.some(cell => cell.row === row && cell.col === col);

    const borders: string[] = [];
    if (r === 0 || !inZone(r - 1, c)) borders.push("border-t-[3px]");
    if (r === draft.size - 1 || !inZone(r + 1, c)) borders.push("border-b-[3px]");
    if (c === 0 || !inZone(r, c - 1)) borders.push("border-l-[3px]");
    if (c === draft.size - 1 || !inZone(r, c + 1)) borders.push("border-r-[3px]");
    return borders.join(" ");
  };

  return (
    <div className="px-6 pb-6 max-w-md mx-auto w-full">
      <div className="flex items-center gap-2 mb-4">
        {(["setup", "zones", "publish"] as BuilderStep[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <button
              onClick={() => { setStep(s); setIsDrawingZone(false); setShowRecipePicker(false); setErrorCell(null); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                step === s
                  ? "bg-primary text-primary-foreground"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500"
              }`}
              data-testid={`button-step-${s}`}
            >
              {i + 1}. {s === "setup" ? "Setup" : s === "zones" ? "Zones" : "Publish"}
            </button>
          </div>
        ))}
      </div>

      {step === "setup" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">Level Name</label>
            <input
              value={draft.name}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder={`Community Level #${useCommunityStore.getState().levels.length + 1}`}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              data-testid="input-level-name"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-2 block">Board Size</label>
            <div className="grid grid-cols-4 gap-2">
              {[4, 5, 6, 7, 8, 9, 10, 11].map(s => (
                <button
                  key={s}
                  onClick={() => setDraftSize(s)}
                  className={`py-2 rounded-xl font-bold text-sm transition-all border-2 ${
                    draft.size === s
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  }`}
                  data-testid={`button-size-${s}`}
                >
                  {s}×{s}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground">How it works:</p>
            <p>1. Choose your board size above</p>
            <p>2. In the Zones tab, tap connected cells to draw a zone</p>
            <p>3. Pick a combination from the suggestions</p>
            <p>4. Fill the entire board, then test play to verify</p>
          </div>

          <button
            onClick={() => setStep("zones")}
            className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm"
            data-testid="button-next-zones"
          >
            Next: Draw Zones
          </button>
        </motion.div>
      )}

      {step === "zones" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Cells: {usedCells}/{totalCells}</span>
            <span>Elements: {currentElements.length}/{draft.size}</span>
          </div>

          {currentElements.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {currentElements.map(el => (
                <span key={el} className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-primary/10 text-primary text-[10px] font-semibold border border-primary/20">
                  <ElementIcon element={el} className="w-3 h-3" />
                  {el}
                </span>
              ))}
            </div>
          )}

          <div className="mx-auto" style={{
            width: draft.size * cellSize + (draft.size - 1) * gap,
          }}>
            <div
              className="grid mx-auto"
              style={{
                gridTemplateColumns: `repeat(${draft.size}, ${cellSize}px)`,
                gridTemplateRows: `repeat(${draft.size}, ${cellSize}px)`,
                gap: `${gap}px`,
              }}
            >
              {Array.from({ length: draft.size }, (_, r) =>
                Array.from({ length: draft.size }, (_, c) => {
                  const zoneIdx = getCellZoneIndex(r, c);
                  const inCurrent = isCellInCurrentZone(r, c);
                  const taken = zoneIdx >= 0;
                  const isError = errorCell === `${r},${c}`;
                  const zoneBorders = getZoneBorderClasses(r, c);

                  return (
                    <button
                      key={`${r}-${c}`}
                      onClick={() => handleCellClick(r, c)}
                      className={`rounded-sm transition-all text-[8px] font-bold flex items-center justify-center ${
                        isError
                          ? "border-2 border-rose-500 bg-rose-100 dark:bg-rose-900/40 ring-2 ring-rose-400/50 animate-pulse"
                          : inCurrent
                            ? "border-2 border-primary bg-primary/20 ring-2 ring-primary/40"
                            : taken
                              ? `${ZONE_COLORS[zoneIdx % ZONE_COLORS.length]} border-slate-400 dark:border-slate-500 ${zoneBorders}`
                              : isDrawingZone && !showRecipePicker
                                ? "border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                                : "border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50"
                      }`}
                      style={taken && !inCurrent && !isError ? { borderColor: undefined } : undefined}
                      disabled={(!isDrawingZone || showRecipePicker) && !inCurrent}
                      data-testid={`cell-builder-${r}-${c}`}
                    >
                      {taken && !inCurrent ? (zoneIdx + 1) : inCurrent ? "+" : ""}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="space-y-2">
            {draft.zones.map((zone, i) => (
              <div key={zone.id} className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${ZONE_COLORS[i % ZONE_COLORS.length]} border-slate-200 dark:border-slate-700`}>
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold bg-white dark:bg-slate-800">{i + 1}</span>
                {zone.recipeName && <ElementIcon element={zone.recipeName} className="w-4 h-4 flex-shrink-0" />}
                <span className="flex-1 text-xs font-semibold truncate">{zone.recipeName ?? zone.ingredients.join("+")}</span>
                <div className="flex gap-0.5">
                  {zone.ingredients.map((ing, j) => (
                    <ElementIcon key={j} element={ing} className="w-3.5 h-3.5" />
                  ))}
                </div>
                <span className="text-[10px] text-muted-foreground">{zone.cells.length}c</span>
                <button onClick={() => { editZone(i); setIsDrawingZone(true); setShowRecipePicker(false); }} className="p-1 hover:bg-white/50 rounded" data-testid={`button-edit-zone-${i}`}>
                  <Edit2 className="w-3 h-3" />
                </button>
                <button onClick={() => { removeZone(i); markEdited(); }} className="p-1 hover:bg-white/50 rounded text-rose-500" data-testid={`button-remove-zone-${i}`}>
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <AnimatePresence>
            {isDrawingZone && !showRecipePicker && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-primary/30 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold">
                    {draft.editingZoneIndex !== null ? "Edit Zone" : "Draw Zone Cells"}
                  </h4>
                  <button onClick={handleCancelZone} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded" data-testid="button-cancel-zone">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-[10px] text-muted-foreground">
                  Tap connected cells to define the zone. ({cellCount}/{maxCellsForZone} max)
                </p>

                <button
                  onClick={handleFinishDrawing}
                  disabled={cellCount === 0}
                  className="w-full py-2 bg-primary text-primary-foreground rounded-xl font-semibold text-xs disabled:opacity-40 flex items-center justify-center gap-2"
                  data-testid="button-pick-combo"
                >
                  <Check className="w-3.5 h-3.5" />
                  Pick Combination ({cellCount} cell{cellCount !== 1 ? 's' : ''})
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showRecipePicker && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-primary/30 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold">
                    {cellCount === 1 ? "Pick an Element" : `Pick a Combination (${cellCount} ingredients)`}
                  </h4>
                  <button onClick={() => setShowRecipePicker(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded" data-testid="button-back-drawing">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {availableRecipes.length === 0 ? (
                  <div className="text-center py-4">
                    <AlertCircle className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">
                      No combinations available for {cellCount} cell{cellCount !== 1 ? 's' : ''} with your current elements.
                      Try a different zone size or remove an existing zone.
                    </p>
                  </div>
                ) : (
                  <div className={`grid ${cellCount === 1 ? 'grid-cols-3' : 'grid-cols-2'} gap-2 max-h-[280px] overflow-y-auto`}>
                    {availableRecipes.map(recipe => (
                      <motion.button
                        key={`${recipe.world}-${recipe.name}`}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handlePickRecipe(recipe)}
                        className="flex flex-col items-center gap-1 p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-primary hover:bg-primary/5 transition-all text-center"
                        data-testid={`button-recipe-${recipe.name}`}
                      >
                        <ElementIcon element={recipe.name} className="w-7 h-7" />
                        <span className="text-[11px] font-bold">{recipe.name}</span>
                        {cellCount > 1 && (
                          <div className="flex flex-wrap justify-center gap-0.5">
                            {recipe.ingredients.map((ing, i) => (
                              <ElementIcon key={i} element={ing} className="w-3 h-3" />
                            ))}
                          </div>
                        )}
                        {recipe.world > 0 && (
                          <span className="text-[8px] text-muted-foreground">W{recipe.world}</span>
                        )}
                      </motion.button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {!isDrawingZone && usedCells < totalCells && (
            <button
              onClick={handleStartZone}
              className="w-full py-2.5 border-2 border-dashed border-primary/40 text-primary rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/5 transition-colors"
              data-testid="button-add-zone"
            >
              <Plus className="w-4 h-4" />
              Add Zone
            </button>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleTestPlay}
              disabled={usedCells < totalCells || draft.zones.length === 0}
              className="flex-1 py-2.5 bg-emerald-500 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-40"
              data-testid="button-test-play"
            >
              <Play className="w-4 h-4" />
              Test Play
            </button>
            <button
              onClick={() => setStep("publish")}
              className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm"
              data-testid="button-goto-publish"
            >
              Review & Publish
            </button>
          </div>
        </motion.div>
      )}

      {step === "publish" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold mb-3">Publish Review</h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <span className="font-semibold">{draft.name || `Community Level #${useCommunityStore.getState().levels.length + 1}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Size</span>
                <span className="font-semibold">{draft.size}x{draft.size}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Elements</span>
                <div className="flex gap-1">
                  {currentElements.map(el => (
                    <ElementIcon key={el} element={el} className="w-4 h-4" />
                  ))}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Zones</span>
                <span className="font-semibold">{draft.zones.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Solved</span>
                {draft.solvedAfterLastEdit ? (
                  <span className="flex items-center gap-1 text-emerald-500 font-semibold">
                    <CheckCircle2 className="w-4 h-4" /> Yes
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-rose-500 font-semibold">
                    <AlertCircle className="w-4 h-4" /> No
                  </span>
                )}
              </div>
            </div>
          </div>

          {!validation.ok && (
            <div className="bg-rose-50 dark:bg-rose-950/30 rounded-2xl p-4 border border-rose-200 dark:border-rose-800">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-rose-500" />
                <h4 className="text-sm font-bold text-rose-600 dark:text-rose-400">Cannot publish yet</h4>
              </div>
              <ul className="space-y-1">
                {validation.errors.map((err, i) => (
                  <li key={i} className="text-xs text-rose-600 dark:text-rose-400 flex items-start gap-1">
                    <span className="mt-0.5">-</span> {err}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex gap-2">
            {!draft.solvedAfterLastEdit && (
              <button
                onClick={handleTestPlay}
                disabled={usedCells < totalCells || draft.zones.length === 0}
                className="flex-1 py-2.5 bg-emerald-500 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-40"
                data-testid="button-test-play-publish"
              >
                <Play className="w-4 h-4" />
                Test & Solve
              </button>
            )}
            <button
              onClick={handlePublish}
              disabled={!validation.ok}
              className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-40"
              data-testid="button-publish"
            >
              <Upload className="w-4 h-4" />
              Publish Level
            </button>
          </div>

          <button
            onClick={handleReset}
            className="w-full py-2 text-rose-500 text-xs font-semibold"
            data-testid="button-reset-draft"
          >
            Reset & Start Over
          </button>
        </motion.div>
      )}
    </div>
  );
}
