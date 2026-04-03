import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Trophy, Clock, Play, Crown, Infinity, Zap, Target, Brain, Flag } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useEndlessStore, EndlessLeaderboardEntry } from "../store/endlessStore";
import { generateEndlessLevel } from "../data/endlessLevels";
import { useGameStore } from "../store/gameStore";
import logoPng from "@assets/Alchegrid_logo_1772115867830.png";

type EndlessTab = "start" | "leaderboard";

function formatTime(ms: number): string {
  const totalSecs = Math.floor(ms / 1000);
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function Endless() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<EndlessTab>("start");
  const [submitName, setSubmitName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const {
    runActive, showGameOver, gameOverReason,
    levelsCompleted, totalScore, totalMistakes, totalTimeMs,
    bestScore, skillTracker,
    leaderboard, startRun, submitScore, resetGameOver, refreshLeaderboard,
  } = useEndlessStore();
  const { initGame } = useGameStore();

  useEffect(() => {
    refreshLeaderboard();
  }, []);

  const handleStartRun = () => {
    startRun();
    const level = generateEndlessLevel(4, 0, 0);
    initGame(level);
    setLocation("/endless/play");
  };

  const handleSubmitScore = async () => {
    const ok = await submitScore(submitName);
    setSubmitted(true);
    if (!ok) setSubmitted(false);
  };

  const handleDismissGameOver = () => {
    resetGameOver();
    setSubmitted(false);
    setSubmitName("");
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col relative overflow-hidden">
      <div className="flex items-center gap-4 p-6 pb-2 relative z-10">
        <Link href="/" className="p-2 text-muted-foreground hover:text-foreground transition-colors rounded-full hover:bg-muted" data-testid="link-back-home">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-2">
          <img src={logoPng} alt="Alchegrid" className="h-7 w-auto object-contain" />
          <span className="text-muted-foreground mx-0.5 text-lg font-bold">:</span>
          <span className="text-[#3aa7ff] text-lg font-bold tracking-wide" data-testid="text-endless-title">ENDLESS</span>
        </div>
      </div>

      <div className="flex gap-2 px-6 pt-2 pb-4 relative z-10">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => { if (showGameOver) handleDismissGameOver(); setTab("start"); }}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all border-2 ${
            tab === "start"
              ? "bg-[#3aa7ff] text-white border-[#3aa7ff] shadow-md"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
          }`}
          data-testid="button-endless-tab-start"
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
          data-testid="button-endless-tab-leaderboard"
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
                <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 bg-[#3aa7ff]/10 text-[#3aa7ff]">
                  <Crown className="w-10 h-10" />
                </div>

                <h2 className="text-2xl font-bold mb-1" data-testid="text-endless-gameover-title">
                  {gameOverReason === 'timer' ? 'Timed Out!' : 'Run Ended'}
                </h2>
                <p className="text-sm text-muted-foreground mb-6">
                  {gameOverReason === 'timer' ? 'Inactive for over 60 seconds.' : 'You surrendered the run.'}
                </p>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                    <div className="text-2xl font-bold text-[#3aa7ff]" data-testid="text-endless-score">{totalScore}</div>
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase">Score</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                    <div className="text-2xl font-bold text-primary" data-testid="text-endless-levels">{levelsCompleted}</div>
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase">Levels</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                    <div className="text-2xl font-bold text-amber-500" data-testid="text-endless-time">{formatTime(totalTimeMs)}</div>
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase">Time</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                    <div className="text-2xl font-bold text-rose-500" data-testid="text-endless-mistakes">{totalMistakes}</div>
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase">Mistakes</div>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 mb-6 text-sm text-muted-foreground">
                  <Target className="w-4 h-4" />
                  <span>Highest grid: <strong className="text-foreground">{skillTracker.currentGridSize}x{skillTracker.currentGridSize}</strong></span>
                </div>

                {!submitted && levelsCompleted >= 1 && totalScore >= 0 && (
                  <div className="space-y-3">
                    <input
                      value={submitName}
                      onChange={(e) => setSubmitName(e.target.value)}
                      placeholder="Enter your name"
                      maxLength={20}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-center font-semibold"
                      data-testid="input-endless-player-name"
                    />
                    <button
                      onClick={handleSubmitScore}
                      className="w-full py-3 bg-[#3aa7ff] text-white rounded-xl font-semibold text-sm"
                      data-testid="button-endless-submit-score"
                    >
                      Submit Score
                    </button>
                  </div>
                )}

                {!submitted && levelsCompleted >= 1 && totalScore < 0 && (
                  <p className="text-sm text-rose-500 font-semibold mb-4" data-testid="text-negative-score-warning">
                    Negative score — cannot submit to leaderboard
                  </p>
                )}

                {submitted && (
                  <p className="text-sm text-emerald-500 font-semibold mb-4">Score submitted!</p>
                )}

                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => { handleDismissGameOver(); setTab("leaderboard"); }}
                    className="flex-1 py-3 bg-amber-500 text-white rounded-xl font-semibold text-sm"
                    data-testid="button-endless-view-leaderboard"
                  >
                    Leaderboard
                  </button>
                  <button
                    onClick={() => { handleDismissGameOver(); handleStartRun(); }}
                    className="flex-1 py-3 bg-[#3aa7ff] text-white rounded-xl font-semibold text-sm"
                    data-testid="button-endless-retry"
                  >
                    Play Again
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
              <div className="bg-gradient-to-br from-[#3aa7ff] to-[#1a6abf] rounded-3xl p-8 text-white text-center shadow-xl">
                <Infinity className="w-16 h-16 mx-auto mb-4 opacity-90" />
                <h2 className="text-2xl font-bold tracking-wider mb-1">
                  <span className="opacity-90">ALCHEGRID:</span> ENDLESS
                </h2>
                <p className="text-white/80 text-sm font-medium">Infinite puzzles. Adaptive difficulty. High scores.</p>
              </div>

              {bestScore > 0 && (
                <div className="flex items-center gap-3 bg-[#3aa7ff]/10 rounded-xl p-4 border border-[#3aa7ff]/30">
                  <Trophy className="w-6 h-6 text-[#3aa7ff]" />
                  <div>
                    <p className="text-sm font-bold">Personal Best</p>
                    <p className="text-xs text-muted-foreground">{bestScore} points</p>
                  </div>
                </div>
              )}

              <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 space-y-3">
                <h3 className="font-bold text-sm mb-3">How It Works</h3>
                <div className="flex items-start gap-3 text-sm">
                  <Brain className="w-4 h-4 text-[#3aa7ff] mt-0.5 flex-shrink-0" />
                  <p className="text-muted-foreground">Starts at 4x4. The game adapts — solve fast and it gets harder. Struggle and it stays steady.</p>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <Zap className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <p className="text-muted-foreground">Harder grids earn more points. Speed gives a bonus multiplier. Mistakes cost points.</p>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <Clock className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
                  <p className="text-muted-foreground">60 seconds inactive = run ends. No level limit — play as long as you can.</p>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <Flag className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                  <p className="text-muted-foreground">Surrender anytime to submit your score. Refreshing resets the run.</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-sm mb-3">Scoring</h3>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-2">
                    <div className="text-xs font-bold text-muted-foreground">4x4</div>
                    <div className="text-sm font-bold text-[#3aa7ff]">100</div>
                    <div className="text-[9px] text-muted-foreground">base</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-2">
                    <div className="text-xs font-bold text-muted-foreground">5x5</div>
                    <div className="text-sm font-bold text-[#3aa7ff]">200</div>
                    <div className="text-[9px] text-muted-foreground">base</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-2">
                    <div className="text-xs font-bold text-muted-foreground">6x6</div>
                    <div className="text-sm font-bold text-[#3aa7ff]">300</div>
                    <div className="text-[9px] text-muted-foreground">base</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-2">
                    <div className="text-xs font-bold text-muted-foreground">7x7</div>
                    <div className="text-sm font-bold text-[#3aa7ff]">500</div>
                    <div className="text-[9px] text-muted-foreground">base</div>
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground mt-2 text-center">Base points x speed bonus - mistake penalty</p>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleStartRun}
                className="w-full py-4 bg-gradient-to-r from-[#3aa7ff] to-[#1a6abf] text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3"
                data-testid="button-start-endless"
              >
                <Infinity className="w-5 h-5" />
                Start Endless Run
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
                  <p className="text-sm text-muted-foreground">Be the first to set a score in Endless Mode!</p>
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <div className="grid grid-cols-[32px_1fr_55px_40px_50px] gap-1 px-3 py-3 bg-slate-50 dark:bg-slate-900 text-[9px] font-bold text-muted-foreground uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                    <span>#</span>
                    <span>Player</span>
                    <span className="text-center">Score</span>
                    <span className="text-center">Lvls</span>
                    <span className="text-right">Time</span>
                  </div>
                  {leaderboard.map((entry, i) => (
                    <div
                      key={i}
                      className={`grid grid-cols-[32px_1fr_55px_40px_50px] gap-1 px-3 py-3 items-center text-sm ${
                        i < 3 ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''
                      } ${i < leaderboard.length - 1 ? 'border-b border-slate-100 dark:border-slate-800' : ''}`}
                      data-testid={`endless-leaderboard-row-${i}`}
                    >
                      <span className={`font-bold text-xs ${
                        i === 0 ? 'text-amber-500' : i === 1 ? 'text-slate-400' : i === 2 ? 'text-amber-700' : 'text-muted-foreground'
                      }`}>
                        {i + 1}
                      </span>
                      <span className="font-semibold truncate text-xs">{entry.playerName}</span>
                      <span className="text-center font-bold text-[#3aa7ff] text-xs">{entry.totalScore}</span>
                      <span className="text-center font-mono text-muted-foreground text-xs">{entry.levelsCompleted}</span>
                      <span className="text-right font-mono text-muted-foreground text-[10px]">{formatTime(entry.totalTimeMs)}</span>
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
