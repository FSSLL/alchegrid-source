import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Skull, Trophy, Clock, Heart, Flag, Play, Crown, Shield } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useHardcoreStore, LeaderboardEntry } from "../store/hardcoreStore";
import { getHardcoreLevel, HARDCORE_TOTAL_LEVELS } from "../data/hardcoreLevels";
import { useGameStore } from "../store/gameStore";
import logoPng from "@assets/Alchegrid_logo_1772115867830.png";

type HardcoreTab = "start" | "leaderboard";

function formatTime(ms: number): string {
  const totalSecs = Math.floor(ms / 1000);
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function Hardcore() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<HardcoreTab>("start");
  const [submitName, setSubmitName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const {
    runActive, showGameOver, gameOverReason,
    currentLevel, mistakesLeft, totalTimeMs, bestLevel,
    leaderboard, startRun, submitScore, resetGameOver, refreshLeaderboard,
  } = useHardcoreStore();
  const { initGame } = useGameStore();

  useEffect(() => {
    refreshLeaderboard();
  }, []);

  const handleStartRun = () => {
    startRun();
    const level = getHardcoreLevel(1);
    if (level) {
      initGame(level);
      setLocation("/hardcore/play");
    }
  };

  const handleSubmitScore = async () => {
    await submitScore(submitName);
    setSubmitted(true);
  };

  const handleDismissGameOver = () => {
    resetGameOver();
    setSubmitted(false);
    setSubmitName("");
  };

  const levelReached = gameOverReason === 'completed' ? currentLevel : currentLevel - 1;

  return (
    <div className="min-h-screen bg-transparent flex flex-col relative overflow-hidden">

      <div className="flex items-center gap-4 p-6 pb-2 relative z-10">
        <Link href="/" className="p-2 text-muted-foreground hover:text-foreground transition-colors rounded-full hover:bg-muted" data-testid="link-back-home">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-2">
          <img src={logoPng} alt="Alchegrid" className="h-7 w-auto object-contain" />
          <span className="text-muted-foreground mx-0.5 text-lg font-bold">:</span>
          <span className="text-rose-500 text-lg font-bold tracking-wide" data-testid="text-hardcore-title">HARDCORE</span>
        </div>
      </div>

      <div className="flex gap-2 px-6 pt-2 pb-4 relative z-10">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => { if (showGameOver) handleDismissGameOver(); setTab("start"); }}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all border-2 ${
            tab === "start"
              ? "bg-rose-500 text-white border-rose-500 shadow-md"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
          }`}
          data-testid="button-tab-start"
        >
          <Play className="w-4 h-4" />
          Start
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => { if (showGameOver) handleDismissGameOver(); setTab("leaderboard"); }}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all border-2 ${
            tab === "leaderboard"
              ? "bg-amber-500 text-white border-amber-500 shadow-md"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
          }`}
          data-testid="button-tab-leaderboard"
        >
          <Trophy className="w-4 h-4" />
          Leaderboard
        </motion.button>
      </div>

      <div className="flex-1 relative z-10 overflow-auto px-6 pb-6 max-w-md mx-auto w-full">
        <AnimatePresence mode="wait">
          {showGameOver && (
            <motion.div
              key="gameover"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-4"
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl text-center">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  gameOverReason === 'completed'
                    ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-500'
                    : 'bg-rose-100 dark:bg-rose-900/30 text-rose-500'
                }`}>
                  {gameOverReason === 'completed'
                    ? <Crown className="w-10 h-10" />
                    : <Skull className="w-10 h-10" />
                  }
                </div>

                <h2 className="text-2xl font-bold mb-1" data-testid="text-gameover-title">
                  {gameOverReason === 'completed' ? 'All 70 Cleared!' :
                   gameOverReason === 'mistakes' ? 'Out of Lives!' :
                   gameOverReason === 'inactivity' ? 'Timed Out!' :
                   'Run Ended'}
                </h2>
                <p className="text-sm text-muted-foreground mb-6">
                  {gameOverReason === 'completed' ? 'Incredible! You beat every hardcore level!' :
                   gameOverReason === 'mistakes' ? 'You used all 3 lives.' :
                   gameOverReason === 'inactivity' ? 'Inactive for over 60 seconds.' :
                   'You surrendered the run.'}
                </p>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                    <div className="text-2xl font-bold text-primary" data-testid="text-level-reached">{levelReached}</div>
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase">Level</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                    <div className="text-2xl font-bold text-amber-500" data-testid="text-total-time">{formatTime(totalTimeMs)}</div>
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase">Time</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                    <div className="text-2xl font-bold text-rose-500" data-testid="text-mistakes-used">{3 - mistakesLeft}</div>
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase">Mistakes</div>
                  </div>
                </div>

                {!submitted && levelReached >= 1 && (
                  <div className="space-y-3">
                    <input
                      value={submitName}
                      onChange={(e) => setSubmitName(e.target.value)}
                      placeholder="Enter your name"
                      maxLength={20}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-center font-semibold"
                      data-testid="input-player-name"
                    />
                    <button
                      onClick={handleSubmitScore}
                      className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm"
                      data-testid="button-submit-score"
                    >
                      Submit Score
                    </button>
                  </div>
                )}

                {submitted && (
                  <p className="text-sm text-emerald-500 font-semibold mb-4">Score submitted!</p>
                )}

                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => { handleDismissGameOver(); setTab("leaderboard"); }}
                    className="flex-1 py-3 bg-amber-500 text-white rounded-xl font-semibold text-sm"
                    data-testid="button-view-leaderboard"
                  >
                    Leaderboard
                  </button>
                  <button
                    onClick={() => { handleDismissGameOver(); handleStartRun(); }}
                    className="flex-1 py-3 bg-rose-500 text-white rounded-xl font-semibold text-sm"
                    data-testid="button-retry-hardcore"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {!showGameOver && tab === "start" && (
            <motion.div
              key="start"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="bg-gradient-to-br from-[#ff6a00] to-rose-600 rounded-3xl p-8 text-white text-center shadow-xl">
                <Skull className="w-16 h-16 mx-auto mb-4 opacity-90" />
                <h2 className="text-2xl font-bold tracking-wider mb-1">
                  <span className="opacity-90">ALCHEGRID:</span> HARDCORE
                </h2>
                <p className="text-white/80 text-sm font-medium">One Run. Three Mistakes. No Mercy.</p>
              </div>

              {bestLevel > 0 && (
                <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800">
                  <Trophy className="w-6 h-6 text-amber-500" />
                  <div>
                    <p className="text-sm font-bold">Personal Best</p>
                    <p className="text-xs text-muted-foreground">Level {bestLevel} reached</p>
                  </div>
                </div>
              )}

              <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 space-y-3">
                <h3 className="font-bold text-sm mb-3">Rules</h3>
                <div className="flex items-start gap-3 text-sm">
                  <Heart className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                  <p className="text-muted-foreground">3 total mistakes. Wrong placement = 1 life lost. 0 lives = game over.</p>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <Shield className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
                  <p className="text-muted-foreground">No hints available. Solve each level using only your brain.</p>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <Clock className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-muted-foreground">Timer runs continuously. 60 seconds inactive = run ends.</p>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <Flag className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <p className="text-muted-foreground">Surrender anytime to submit your score. Refreshing resets the run.</p>
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleStartRun}
                className="w-full py-4 bg-gradient-to-r from-[#ff6a00] to-rose-500 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3"
                data-testid="button-start-hardcore"
              >
                <Skull className="w-5 h-5" />
                Start Hardcore Run
              </motion.button>
            </motion.div>
          )}

          {!showGameOver && tab === "leaderboard" && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {leaderboard.length === 0 ? (
                <div className="text-center py-16">
                  <Trophy className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                  <p className="text-lg font-bold mb-1">No Scores Yet</p>
                  <p className="text-sm text-muted-foreground">Be the first to conquer Hardcore Mode!</p>
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <div className="grid grid-cols-[40px_1fr_60px_70px] gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-900 text-[10px] font-bold text-muted-foreground uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                    <span>#</span>
                    <span>Player</span>
                    <span className="text-center">Level</span>
                    <span className="text-right">Time</span>
                  </div>
                  {leaderboard.map((entry, i) => (
                    <div
                      key={i}
                      className={`grid grid-cols-[40px_1fr_60px_70px] gap-2 px-4 py-3 items-center text-sm ${
                        i < 3 ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''
                      } ${i < leaderboard.length - 1 ? 'border-b border-slate-100 dark:border-slate-800' : ''}`}
                      data-testid={`leaderboard-row-${i}`}
                    >
                      <span className={`font-bold ${
                        i === 0 ? 'text-amber-500' : i === 1 ? 'text-slate-400' : i === 2 ? 'text-amber-700' : 'text-muted-foreground'
                      }`}>
                        {i + 1}
                      </span>
                      <span className="font-semibold truncate">{entry.playerName}</span>
                      <span className="text-center font-bold text-primary">{entry.levelReached}</span>
                      <span className="text-right font-mono text-muted-foreground text-xs">{formatTime(entry.totalTimeMs)}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
