import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Globe } from "lucide-react";
import { ElementIcon } from "./ElementIcon";
import { WorldInfo } from "../../lib/levelRegistry";

interface Props {
  world: WorldInfo;
  prevWorldName?: string;
  isFirstVisit: boolean;
  onClose: () => void;
}

export function WorldIntroCard({ world, prevWorldName, isFirstVisit, onClose }: Props) {
  const isWorld1 = world.worldNumber === 1;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 12 }}
          transition={{ type: "spring", damping: 22, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 w-full max-w-sm overflow-hidden"
          data-testid="world-intro-card"
        >
          <div className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-transparent px-6 pt-6 pb-4">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              data-testid="button-close-world-intro"
            >
              <X className="w-4 h-4 text-slate-400" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                {isFirstVisit && !isWorld1
                  ? <Sparkles className="w-5 h-5 text-primary" />
                  : <Globe className="w-5 h-5 text-primary" />
                }
              </div>
              <div>
                {isFirstVisit && !isWorld1 && prevWorldName ? (
                  <p className="text-xs font-semibold text-primary uppercase tracking-wider">World Unlocked!</p>
                ) : (
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">About This World</p>
                )}
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 leading-tight">{world.name}</h2>
              </div>
            </div>

            {isFirstVisit && !isWorld1 && prevWorldName ? (
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                You've mastered <span className="font-semibold text-slate-700 dark:text-slate-300">{prevWorldName}</span>! 
                This world has its own unique elements — even familiar ones combine into completely different results here.
              </p>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Each world has its own elements and combinations. The same ingredient pair may produce something entirely different than in another world.
              </p>
            )}
          </div>

          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              {world.elements.length} Elements · {world.size}×{world.size} Grid
            </p>
            <div className="flex flex-wrap gap-2">
              {world.elements.map((el) => (
                <div
                  key={el}
                  className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-2.5 py-1.5"
                >
                  <ElementIcon element={el as any} className="w-6 h-6" />
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 capitalize">{el}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="px-6 pb-6">
            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-primary text-white font-bold text-base hover:bg-primary/90 active:scale-[0.98] transition-all"
              data-testid="button-world-intro-lets-go"
            >
              {isFirstVisit && !isWorld1 ? "Let's Explore!" : "Got it"}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
