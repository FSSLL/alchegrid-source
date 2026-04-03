import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Play, BookOpen, Settings, Coins, Lightbulb, ChevronRight, Globe, Infinity, Users, Skull } from "lucide-react";
import { usePlayerStore } from "../store/playerStore";
import { useGameStore } from "../store/gameStore";
import { useLocation } from "wouter";
import { globalToWorld, getLevelData, WORLD_INFO, LEVELS_PER_WORLD } from "../lib/levelRegistry";
import { TutorialPopup } from "../components/TutorialPopup";
import logoPng from "@assets/Alchegrid_logo_1772115867830.png";
import bannerBgPng from "@assets/text_field_background_1772167557322.png";
import hardcoreBgPng from "@assets/Hardcore_2_button_background_1772167502894.png";
import playBtnPng from "@assets/play_button_1772167927124.png";
import cardBgPng from "@assets/card_3_1772169104967.png";

function AlchegridLogo() {
  return (
    <div data-testid="text-app-title">
      <img src={logoPng} alt="Alchegrid" className="w-full h-auto object-contain max-h-[562px]" />
    </div>
  );
}

export default function Home() {
  const { coins, hintBalance, progressIndex, unlimitedHints, tutorialDismissed, dismissTutorialPopup } = usePlayerStore();
  const { initGame } = useGameStore();
  const [, setLocation] = useLocation();
  const [showTutorialPopup, setShowTutorialPopup] = useState(false);

  useEffect(() => {
    if (!tutorialDismissed) {
      setShowTutorialPopup(true);
    }
  }, []);

  const handleTutorialPopupClose = (neverShowAgain: boolean) => {
    setShowTutorialPopup(false);
    if (neverShowAgain) {
      dismissTutorialPopup();
    }
  };

  const nextGlobalLevel = progressIndex + 1;
  const { worldIndex, levelInWorld } = globalToWorld(nextGlobalLevel);
  const worldInfo = WORLD_INFO[worldIndex];
  const allComplete = progressIndex >= WORLD_INFO.length * LEVELS_PER_WORLD;

  const handlePlayNext = () => {
    const levelData = getLevelData(nextGlobalLevel);
    if (!levelData) return;
    initGame(levelData);
    setLocation(`/game/${nextGlobalLevel}`);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col p-6 pb-16 relative overflow-x-hidden overflow-y-auto">

      <div className="flex flex-col items-center mb-6 relative z-10">
        <div className="w-[70%]">
          <AlchegridLogo />
        </div>
        <p className="text-sm mt-1 tracking-widest font-bold text-center"
           style={{
             background: 'linear-gradient(90deg, #ff6a00, #ffb347, #ffd700, #ffb347, #ff6a00)',
             WebkitBackgroundClip: 'text',
             WebkitTextFillColor: 'transparent',
             textShadow: '0 0 20px rgba(255,106,0,0.3)',
             letterSpacing: '0.15em',
           }}
        >Master the Elements. Conquer the Grid.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md mx-auto space-y-5 relative z-10"
      >
        <div className="relative group">
          <img
            src={cardBgPng}
            alt=""
            className="w-full h-auto object-contain"
            draggable={false}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-10" style={{ paddingTop: 'calc(2.5rem + 35px)' }}>
            <p className="text-xs text-white mb-3 leading-relaxed text-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
              A strategic elemental puzzle game where<br />logic, geometry, and alchemy combine.
            </p>
            <h2 className="text-xl font-extrabold mb-1 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]" data-testid="text-continue-title">
              {allComplete ? 'All Complete!' : 'Continue Journey'}
            </h2>
            <p className="text-white font-bold text-sm mb-3 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]" data-testid="text-continue-subtitle">
              {allComplete
                ? 'You have completed all available levels!'
                : `${worldInfo?.name || 'World'} \u2022 Level ${levelInWorld}`
              }
            </p>
            <div className="flex gap-3 mb-4">
              <div className="flex items-center gap-1.5 bg-black/40 text-amber-400 px-3 py-1.5 rounded-full font-bold text-sm border border-amber-400/30" data-testid="text-coins">
                <Coins className="w-4 h-4" />
                <span>{coins}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-black/40 text-emerald-400 px-3 py-1.5 rounded-full font-bold text-sm border border-emerald-400/30" data-testid="text-hints">
                <Lightbulb className="w-4 h-4" />
                {unlimitedHints ? <Infinity className="w-4 h-4" /> : <span>{hintBalance}</span>}
              </div>
            </div>
            {!allComplete && (
              <motion.div
                onClick={handlePlayNext}
                className="relative w-[75%] cursor-pointer transition-all hover:brightness-110"
                style={{ marginTop: '-30px' }}
                whileTap={{ scale: 0.96 }}
                data-testid="button-play-next"
              >
                <img
                  src={playBtnPng}
                  alt=""
                  className="w-full h-auto object-contain"
                  draggable={false}
                />
                <div className="absolute inset-0 flex items-center justify-center gap-2" style={{ paddingTop: '20px' }}>
                  <Play className="w-4 h-4 fill-white text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
                  <span className="font-bold text-base text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wide">Play Level {levelInWorld}</span>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        <motion.div
          whileTap={{ scale: 0.96 }}
          onClick={() => setLocation("/worlds")}
          className="relative cursor-pointer transition-all hover:brightness-110"
          data-testid="button-world-select"
        >
          <img
            src={bannerBgPng}
            alt=""
            className="w-full h-auto object-contain"
            draggable={false}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <h4 className="font-bold text-lg text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wide">Select World</h4>
              <p className="text-[10px] text-white/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Browse & replay levels</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileTap={{ scale: 0.96 }}
          onClick={() => setLocation("/community")}
          className="relative cursor-pointer transition-all hover:brightness-110"
          data-testid="button-community"
        >
          <img
            src={bannerBgPng}
            alt=""
            className="w-full h-auto object-contain"
            draggable={false}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <h4 className="font-bold text-lg text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wide">Community</h4>
              <p className="text-[10px] text-white/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Build & play custom levels</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileTap={{ scale: 0.96 }}
          onClick={() => setLocation("/tutorial")}
          className="relative cursor-pointer transition-all hover:brightness-110"
          data-testid="button-tutorial"
        >
          <img
            src={bannerBgPng}
            alt=""
            className="w-full h-auto object-contain"
            draggable={false}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <h4 className="font-bold text-lg text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wide">Tutorial</h4>
              <p className="text-[10px] text-white/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Learn how to play</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileTap={{ scale: 0.96 }}
          onClick={() => setLocation("/endless")}
          className="relative cursor-pointer transition-all hover:brightness-110"
          data-testid="button-endless"
        >
          <img
            src={bannerBgPng}
            alt=""
            className="w-full h-auto object-contain"
            draggable={false}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <h4 className="font-bold text-lg text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wide flex items-center justify-center gap-2">
                <Infinity className="w-5 h-5" />
                Endless Mode
              </h4>
              <p className="text-[10px] text-white/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Adaptive difficulty, chase high scores</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileTap={{ scale: 0.96 }}
          onClick={() => setLocation("/hardcore")}
          className="relative cursor-pointer transition-all hover:brightness-110"
          data-testid="button-hardcore"
        >
          <img
            src={hardcoreBgPng}
            alt=""
            className="w-full h-auto object-contain"
            draggable={false}
          />
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          <motion.div
            whileTap={{ scale: 0.96 }}
            onClick={() => setLocation("/catalog")}
            className="relative cursor-pointer transition-all hover:brightness-110"
            data-testid="button-catalog"
          >
            <img
              src={bannerBgPng}
              alt=""
              className="w-full h-auto object-contain"
              draggable={false}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-bold text-sm text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wide">Catalog</span>
            </div>
          </motion.div>

          <motion.div
            whileTap={{ scale: 0.96 }}
            onClick={() => setLocation("/settings")}
            className="relative cursor-pointer transition-all hover:brightness-110"
            data-testid="button-settings"
          >
            <img
              src={bannerBgPng}
              alt=""
              className="w-full h-auto object-contain"
              draggable={false}
            />
            <div className="absolute inset-0 flex items-center justify-center gap-1.5">
              <Settings className="w-4 h-4 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
              <span className="font-bold text-sm text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wide">Settings</span>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <TutorialPopup show={showTutorialPopup} onClose={handleTutorialPopupClose} />
    </div>
  );
}
