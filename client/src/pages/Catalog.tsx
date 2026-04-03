import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronDown, ChevronUp, X, BookOpen, Info } from "lucide-react";
import { Link } from "wouter";
import { RECIPE_CATALOG, Recipe } from "../store/communityStore";
import { ElementIcon } from "../components/game/ElementIcon";
import { ELEMENT_DEFINITIONS } from "../data/elementDefinitions";

const WORLDS = [
  {
    number: 1,
    name: "Nature Lab",
    size: "4×4",
    elements: ["Wind", "Earth", "Fire", "Water"],
    color: "from-emerald-500/20 to-green-500/20",
    border: "border-emerald-200 dark:border-emerald-800",
    badge: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400",
  },
  {
    number: 2,
    name: "Materials Workshop",
    size: "5×5",
    elements: ["Wood", "Metal", "Glass", "Rubber", "Plastic"],
    color: "from-amber-500/20 to-orange-500/20",
    border: "border-amber-200 dark:border-amber-800",
    badge: "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400",
  },
  {
    number: 3,
    name: "Machines & Power",
    size: "6×6",
    elements: ["Metal", "Rubber", "Plastic", "Glass", "Electricity", "Fuel"],
    color: "from-blue-500/20 to-indigo-500/20",
    border: "border-blue-200 dark:border-blue-800",
    badge: "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400",
  },
  {
    number: 4,
    name: "Chemistry Lab",
    size: "7×7",
    elements: ["Water", "Heat", "Gas", "Carbon", "Metal", "Acid", "Base"],
    color: "from-purple-500/20 to-violet-500/20",
    border: "border-purple-200 dark:border-purple-800",
    badge: "bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400",
  },
  {
    number: 5,
    name: "Quantum Realm",
    size: "8×8",
    elements: ["Particle", "Wave", "Energy", "Void", "Spin", "Field", "Observer", "Charge"],
    color: "from-cyan-500/20 to-teal-500/20",
    border: "border-cyan-200 dark:border-cyan-800",
    badge: "bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-400",
  },
  {
    number: 6,
    name: "Biology",
    size: "9×9",
    elements: ["Cell", "Water", "Light", "Carbon", "Oxygen", "Nitrogen", "Heat", "Acid", "Enzyme"],
    color: "from-green-500/20 to-lime-500/20",
    border: "border-green-200 dark:border-green-800",
    badge: "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400",
  },
  {
    number: 7,
    name: "Civilization",
    size: "10×10",
    elements: ["Stone", "Wood", "Metal", "Fire", "Knowledge", "Labor", "Time", "Soil", "Water", "Spirit"],
    color: "from-orange-500/20 to-yellow-500/20",
    border: "border-orange-200 dark:border-orange-800",
    badge: "bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400",
  },
  {
    number: 8,
    name: "Cosmos",
    size: "11×11",
    elements: ["Void", "Light", "Gravity", "Plasma", "Dust", "Ice", "Time", "Magnetism", "Radiation", "Gas", "Dark Matter"],
    color: "from-violet-500/20 to-indigo-500/20",
    border: "border-violet-200 dark:border-violet-800",
    badge: "bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-400",
  },
];

interface TooltipInfo {
  name: string;
  definition: string;
}

function DefinitionPopup({ info, onClose }: { info: TooltipInfo; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ type: "spring", damping: 26, stiffness: 340 }}
      className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pt-2"
      onClick={onClose}
    >
      <div
        className="max-w-md mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
            <ElementIcon element={info.name as any} className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-slate-800 dark:text-slate-100">{info.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{info.definition}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            data-testid="button-close-definition"
          >
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function getRecipesForWorld(worldNumber: number): Recipe[] {
  return RECIPE_CATALOG.filter(r => r.world === worldNumber);
}

export default function Catalog() {
  const [expandedWorld, setExpandedWorld] = useState<number | null>(1);
  const [activeDefinition, setActiveDefinition] = useState<TooltipInfo | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  const toggleWorld = (num: number) => {
    setExpandedWorld(prev => prev === num ? null : num);
  };

  const showDefinition = (name: string) => {
    const def = ELEMENT_DEFINITIONS[name];
    if (def) {
      setActiveDefinition({ name, definition: def });
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col relative overflow-hidden">

      <div className="flex items-center gap-4 p-6 pb-2 relative z-10">
        <Link href="/" className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-800" data-testid="link-back-home">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" data-testid="text-catalog-title">Combination Catalog</h1>
            <button
              onClick={() => setShowHelp(true)}
              className="p-1 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
              data-testid="button-catalog-help"
            >
              <Info className="w-4 h-4 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" />
            </button>
          </div>
          <p className="text-xs text-white/70 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">All worlds and their recipes</p>
        </div>
      </div>

      <div className="flex-1 relative z-10 overflow-auto px-6 py-4 space-y-4 max-w-lg mx-auto w-full pb-24">
        {WORLDS.map(world => {
          const recipes = getRecipesForWorld(world.number);
          const isExpanded = expandedWorld === world.number;
          const grouped: Record<number, Recipe[]> = {};
          for (const r of recipes) {
            const count = r.ingredients.length;
            if (!grouped[count]) grouped[count] = [];
            grouped[count].push(r);
          }
          const sortedKeys = Object.keys(grouped).map(Number).sort((a, b) => a - b);

          return (
            <motion.div
              key={world.number}
              layout
              className={`rounded-2xl border ${world.border} overflow-hidden bg-white dark:bg-slate-900 shadow-sm`}
              data-testid={`card-world-${world.number}`}
            >
              <button
                onClick={() => toggleWorld(world.number)}
                className="w-full flex items-center gap-4 p-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                data-testid={`button-toggle-world-${world.number}`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${world.color} flex items-center justify-center text-lg font-bold`}>
                  {world.number}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm">{world.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-muted-foreground">{world.size} grid</span>
                    <span className="text-[10px] text-muted-foreground">·</span>
                    <span className="text-[10px] text-muted-foreground">{recipes.length} combos</span>
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-slate-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-400" />
                )}
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-2">
                      <p className="text-[9px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                        <BookOpen className="w-3 h-3" /> Tap to learn
                      </p>
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {world.elements.map(el => (
                          <button
                            key={el}
                            onClick={() => showDefinition(el)}
                            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold ${world.badge} active:scale-95 transition-transform`}
                            data-testid={`element-badge-${el}`}
                          >
                            <ElementIcon element={el} className="w-3.5 h-3.5" />
                            {el}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="px-4 pb-4 space-y-4">
                      {sortedKeys.map(count => (
                        <div key={count}>
                          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            {count}-Element Combinations
                          </p>
                          <div className="grid grid-cols-1 gap-2">
                            {grouped[count].map(recipe => (
                              <div
                                key={recipe.name}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
                                data-testid={`recipe-${recipe.name}`}
                              >
                                <button
                                  onClick={() => showDefinition(recipe.name)}
                                  className="flex items-center gap-2 min-w-0 flex-shrink-0 active:scale-95 transition-transform"
                                  title="Tap to learn"
                                >
                                  <ElementIcon element={recipe.name} className="w-6 h-6 flex-shrink-0" />
                                  <span className="font-bold text-sm hover:text-primary transition-colors">{recipe.name}</span>
                                </button>
                                <span className="text-muted-foreground text-xs flex-shrink-0">=</span>
                                <div className="flex flex-wrap gap-1.5 flex-1">
                                  {recipe.ingredients.map((ing, i) => (
                                    <button
                                      key={i}
                                      onClick={() => showDefinition(ing)}
                                      className="flex items-center gap-0.5 active:scale-95 transition-transform"
                                    >
                                      <ElementIcon element={ing} className="w-4 h-4" />
                                      <span className="text-xs text-muted-foreground hover:text-primary transition-colors">{ing}</span>
                                      {i < recipe.ingredients.length - 1 && (
                                        <span className="text-muted-foreground text-[10px] ml-0.5">+</span>
                                      )}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {activeDefinition && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/30"
              onClick={() => setActiveDefinition(null)}
            />
            <DefinitionPopup
              info={activeDefinition}
              onClose={() => setActiveDefinition(null)}
            />
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowHelp(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 8 }}
              transition={{ type: "spring", damping: 24, stiffness: 320 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 w-full max-w-sm overflow-hidden"
              data-testid="catalog-help-card"
            >
              <div className="relative px-6 pt-6 pb-4 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
                <button
                  onClick={() => setShowHelp(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  data-testid="button-close-catalog-help"
                >
                  <X className="w-4 h-4 text-slate-400" />
                </button>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">How to Use the Catalog</h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  This catalog shows every element and combination recipe across all 8 worlds. Each world uses its own unique set of elements — even familiar ones may combine differently from world to world.
                </p>
              </div>
              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Info className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Tap any element badge or combination name</span> to get a short educational description of what it is.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0 mt-0.5">
                    <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Ingredients are also tappable</span> — learn what every single element in a recipe actually is.
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6">
                <button
                  onClick={() => setShowHelp(false)}
                  className="w-full py-3 rounded-2xl bg-primary text-white font-bold text-sm hover:bg-primary/90 active:scale-[0.98] transition-all"
                  data-testid="button-catalog-help-got-it"
                >
                  Got it!
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
