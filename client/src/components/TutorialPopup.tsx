import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, X } from "lucide-react";
import { useLocation } from "wouter";

interface Props {
  show: boolean;
  onClose: (neverShowAgain: boolean) => void;
}

export function TutorialPopup({ show, onClose }: Props) {
  const [neverShow, setNeverShow] = useState(false);
  const [, setLocation] = useLocation();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
        >
          <div className="absolute inset-0 bg-black/60" onClick={() => onClose(neverShow)} />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="relative w-full max-w-sm bg-[hsl(222,25%,12%)] border border-white/15 rounded-2xl p-6 shadow-2xl"
            data-testid="popup-tutorial"
          >
            <button
              onClick={() => onClose(neverShow)}
              className="absolute top-3 right-3 p-1.5 text-white/40 hover:text-white transition-colors rounded-full hover:bg-white/10"
              data-testid="button-popup-close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-amber-500/20 flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-amber-400" />
              </div>

              <h3 className="text-lg font-bold text-white">
                New to Alchegrid?
              </h3>

              <p className="text-white/70 text-sm leading-relaxed">
                Play the tutorial to learn how the game works — elements, combinations, zones, and more!
              </p>

              <p className="text-white/50 text-xs">
                You can always replay the tutorial from the home screen.
              </p>

              <div className="flex flex-col gap-3 w-full mt-2">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    onClose(neverShow);
                    setLocation("/tutorial");
                  }}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2"
                  data-testid="button-popup-tutorial"
                >
                  <BookOpen className="w-4 h-4" />
                  Play Tutorial
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onClose(neverShow)}
                  className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 font-medium text-sm transition-colors"
                  data-testid="button-popup-dismiss"
                >
                  Not Now
                </motion.button>
              </div>

              <label className="flex items-center gap-2 cursor-pointer mt-1" data-testid="checkbox-never-show">
                <input
                  type="checkbox"
                  checked={neverShow}
                  onChange={(e) => setNeverShow(e.target.checked)}
                  className="w-4 h-4 rounded border-white/30 bg-white/10 accent-amber-500"
                />
                <span className="text-white/50 text-xs">Don't show this again</span>
              </label>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
