import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Lock, Star } from "lucide-react";
import { Link } from "wouter";
import { WORLD_INFO, LEVELS_PER_WORLD, isWorldUnlocked, getWorldStars, STARS_TO_UNLOCK_NEXT_WORLD } from "../lib/levelRegistry";
import { usePlayerStore } from "../store/playerStore";
import natureLabBtnPng from "@assets/nature_lab_button_1772170531713.png";
import materialsWorkshopBtnPng from "@assets/Materials_workshop_button_1772171244487.png";
import machinesPowerBtnPng from "@assets/Machines_and_power_button_1772171452437.png";
import chemistryLabBtnPng from "@assets/chemistry_lab_button_1772171567710.png";
import quantumRealmBtnPng from "@assets/quantum_realm_button_1772171673767.png";
import biologyBtnPng from "@assets/WORLD_6_PLATE_BIOLOGY_1775168325470.png";
import civilizationBtnPng from "@assets/WORLD_7_PLATE_CIVILIZATION_filled_1775221671691.png";
import cosmosBtnPng from "@assets/WORLD_8_PLATE_COSMOS_1775168325469.png";

export default function WorldSelect() {
  const { progressIndex, starsByLevel } = usePlayerStore();
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-transparent flex flex-col p-6 relative overflow-hidden">

      <div className="flex items-center gap-4 mb-8 relative z-10">
        <Link href="/" className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-800" data-testid="link-back-home">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-3xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" data-testid="text-world-select-title">Select World</h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md mx-auto space-y-4 relative z-10"
      >
        {(() => {
          const w1 = WORLD_INFO[0];
          const w1Completed = Math.max(0, Math.min(LEVELS_PER_WORLD, progressIndex - w1.globalStart + 1));
          const w1Stars = getWorldStars(0, starsByLevel);
          const w1MaxStars = LEVELS_PER_WORLD * 3;
          return (
            <motion.div
              whileTap={{ scale: 0.96 }}
              onClick={() => setLocation("/worlds/1")}
              className="relative cursor-pointer transition-all hover:brightness-110"
              data-testid="button-nature-lab"
            >
              <img
                src={natureLabBtnPng}
                alt=""
                className="w-full h-auto object-contain"
                draggable={false}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: '20px' }}>
                <span className="font-extrabold text-3xl text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] tracking-wide">Nature Lab</span>
                <span className="text-base text-white/90 font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  4x4 Grid • {w1Completed}/{LEVELS_PER_WORLD} Complete
                </span>
                <div className="flex items-center gap-1.5 mt-1">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <span className="text-base font-bold text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">{w1Stars}/{w1MaxStars}</span>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {(() => {
          const w2 = WORLD_INFO[1];
          const w2Completed = Math.max(0, Math.min(LEVELS_PER_WORLD, progressIndex - w2.globalStart + 1));
          const w2Stars = getWorldStars(1, starsByLevel);
          const w2MaxStars = LEVELS_PER_WORLD * 3;
          const w2Unlocked = isWorldUnlocked(1, progressIndex, starsByLevel);
          return (
            <motion.div
              whileTap={w2Unlocked ? { scale: 0.96 } : {}}
              onClick={() => w2Unlocked && setLocation("/worlds/2")}
              className={`relative transition-all ${w2Unlocked ? 'cursor-pointer hover:brightness-110' : 'opacity-50 cursor-not-allowed'}`}
              data-testid="button-materials-workshop"
            >
              <img
                src={materialsWorkshopBtnPng}
                alt=""
                className="w-full h-auto object-contain"
                draggable={false}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: '35px' }}>
                <span className="font-extrabold text-2xl text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] tracking-wide">Materials Workshop</span>
                <span className="text-base text-white/90 font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {w2Unlocked ? `5x5 Grid • ${w2Completed}/${LEVELS_PER_WORLD} Complete` : `Collect ${STARS_TO_UNLOCK_NEXT_WORLD} stars in Nature Lab`}
                </span>
                {w2Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    <span className="text-base font-bold text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">{w2Stars}/{w2MaxStars}</span>
                  </div>
                )}
                {!w2Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Lock className="w-5 h-5 text-white/70" />
                    <span className="text-base font-bold text-white/70 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">Locked</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })()}

        {(() => {
          const w3 = WORLD_INFO[2];
          const w3Completed = Math.max(0, Math.min(LEVELS_PER_WORLD, progressIndex - w3.globalStart + 1));
          const w3Stars = getWorldStars(2, starsByLevel);
          const w3MaxStars = LEVELS_PER_WORLD * 3;
          const w3Unlocked = isWorldUnlocked(2, progressIndex, starsByLevel);
          const prevWorldName = WORLD_INFO[1]?.name || '';
          return (
            <motion.div
              whileTap={w3Unlocked ? { scale: 0.96 } : {}}
              onClick={() => w3Unlocked && setLocation("/worlds/3")}
              className={`relative transition-all ${w3Unlocked ? 'cursor-pointer hover:brightness-110' : 'opacity-50 cursor-not-allowed'}`}
              data-testid="button-machines-power"
            >
              <img
                src={machinesPowerBtnPng}
                alt=""
                className="w-full h-auto object-contain"
                draggable={false}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: '35px' }}>
                <span className="font-extrabold text-2xl text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] tracking-wide">Machines & Power</span>
                <span className="text-base text-white/90 font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {w3Unlocked ? `6x6 Grid • ${w3Completed}/${LEVELS_PER_WORLD} Complete` : `Collect ${STARS_TO_UNLOCK_NEXT_WORLD} stars in ${prevWorldName}`}
                </span>
                {w3Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    <span className="text-base font-bold text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">{w3Stars}/{w3MaxStars}</span>
                  </div>
                )}
                {!w3Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Lock className="w-5 h-5 text-white/70" />
                    <span className="text-base font-bold text-white/70 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">Locked</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })()}

        {(() => {
          const w4 = WORLD_INFO[3];
          const w4Completed = Math.max(0, Math.min(LEVELS_PER_WORLD, progressIndex - w4.globalStart + 1));
          const w4Stars = getWorldStars(3, starsByLevel);
          const w4MaxStars = LEVELS_PER_WORLD * 3;
          const w4Unlocked = isWorldUnlocked(3, progressIndex, starsByLevel);
          const prevWorldName = WORLD_INFO[2]?.name || '';
          return (
            <motion.div
              whileTap={w4Unlocked ? { scale: 0.96 } : {}}
              onClick={() => w4Unlocked && setLocation("/worlds/4")}
              className={`relative transition-all ${w4Unlocked ? 'cursor-pointer hover:brightness-110' : 'opacity-50 cursor-not-allowed'}`}
              data-testid="button-chemistry-lab"
            >
              <img
                src={chemistryLabBtnPng}
                alt=""
                className="w-full h-auto object-contain"
                draggable={false}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: '35px' }}>
                <span className="font-extrabold text-2xl text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] tracking-wide">Chemistry Lab</span>
                <span className="text-base text-white/90 font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {w4Unlocked ? `7x7 Grid • ${w4Completed}/${LEVELS_PER_WORLD} Complete` : `Collect ${STARS_TO_UNLOCK_NEXT_WORLD} stars in ${prevWorldName}`}
                </span>
                {w4Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    <span className="text-base font-bold text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">{w4Stars}/{w4MaxStars}</span>
                  </div>
                )}
                {!w4Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Lock className="w-5 h-5 text-white/70" />
                    <span className="text-base font-bold text-white/70 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">Locked</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })()}

        {(() => {
          const w5 = WORLD_INFO[4];
          const w5Completed = Math.max(0, Math.min(LEVELS_PER_WORLD, progressIndex - w5.globalStart + 1));
          const w5Stars = getWorldStars(4, starsByLevel);
          const w5MaxStars = LEVELS_PER_WORLD * 3;
          const w5Unlocked = isWorldUnlocked(4, progressIndex, starsByLevel);
          const prevWorldName = WORLD_INFO[3]?.name || '';
          return (
            <motion.div
              whileTap={w5Unlocked ? { scale: 0.96 } : {}}
              onClick={() => w5Unlocked && setLocation("/worlds/5")}
              className={`relative transition-all ${w5Unlocked ? 'cursor-pointer hover:brightness-110' : 'opacity-50 cursor-not-allowed'}`}
              data-testid="button-quantum-realm"
            >
              <img
                src={quantumRealmBtnPng}
                alt=""
                className="w-full h-auto object-contain"
                draggable={false}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: '35px' }}>
                <span className="font-extrabold text-2xl text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] tracking-wide">Quantum Realm</span>
                <span className="text-base text-white/90 font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {w5Unlocked ? `8x8 Grid • ${w5Completed}/${LEVELS_PER_WORLD} Complete` : `Collect ${STARS_TO_UNLOCK_NEXT_WORLD} stars in ${prevWorldName}`}
                </span>
                {w5Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    <span className="text-base font-bold text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">{w5Stars}/{w5MaxStars}</span>
                  </div>
                )}
                {!w5Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Lock className="w-5 h-5 text-white/70" />
                    <span className="text-base font-bold text-white/70 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">Locked</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })()}

        {(() => {
          const w6 = WORLD_INFO[5];
          const w6Completed = Math.max(0, Math.min(LEVELS_PER_WORLD, progressIndex - w6.globalStart + 1));
          const w6Stars = getWorldStars(5, starsByLevel);
          const w6MaxStars = LEVELS_PER_WORLD * 3;
          const w6Unlocked = isWorldUnlocked(5, progressIndex, starsByLevel);
          const prevWorldName6 = WORLD_INFO[4]?.name || '';
          return (
            <motion.div
              whileTap={w6Unlocked ? { scale: 0.96 } : {}}
              onClick={() => w6Unlocked && setLocation("/worlds/6")}
              className={`relative transition-all ${w6Unlocked ? 'cursor-pointer hover:brightness-110' : 'opacity-50 cursor-not-allowed'}`}
              data-testid="button-biology"
            >
              <img src={biologyBtnPng} alt="" className="w-full h-auto object-contain" draggable={false} />
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: '35px' }}>
                <span className="font-extrabold text-2xl text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] tracking-wide">Biology</span>
                <span className="text-base text-white/90 font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {w6Unlocked ? `9×9 Grid • ${w6Completed}/${LEVELS_PER_WORLD} Complete` : `Collect ${STARS_TO_UNLOCK_NEXT_WORLD} stars in ${prevWorldName6}`}
                </span>
                {w6Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    <span className="text-base font-bold text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">{w6Stars}/{w6MaxStars}</span>
                  </div>
                )}
                {!w6Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Lock className="w-5 h-5 text-white/70" />
                    <span className="text-base font-bold text-white/70 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">Locked</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })()}

        {(() => {
          const w7 = WORLD_INFO[6];
          const w7Completed = Math.max(0, Math.min(LEVELS_PER_WORLD, progressIndex - w7.globalStart + 1));
          const w7Stars = getWorldStars(6, starsByLevel);
          const w7MaxStars = LEVELS_PER_WORLD * 3;
          const w7Unlocked = isWorldUnlocked(6, progressIndex, starsByLevel);
          const prevWorldName7 = WORLD_INFO[5]?.name || '';
          return (
            <motion.div
              whileTap={w7Unlocked ? { scale: 0.96 } : {}}
              onClick={() => w7Unlocked && setLocation("/worlds/7")}
              className={`relative transition-all ${w7Unlocked ? 'cursor-pointer hover:brightness-110' : 'opacity-50 cursor-not-allowed'}`}
              data-testid="button-civilization"
            >
              <img src={civilizationBtnPng} alt="" className="w-full h-auto object-contain" draggable={false} />
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: '35px' }}>
                <span className="font-extrabold text-2xl text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] tracking-wide">Civilization</span>
                <span className="text-base text-white/90 font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {w7Unlocked ? `10×10 Grid • ${w7Completed}/${LEVELS_PER_WORLD} Complete` : `Collect ${STARS_TO_UNLOCK_NEXT_WORLD} stars in ${prevWorldName7}`}
                </span>
                {w7Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    <span className="text-base font-bold text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">{w7Stars}/{w7MaxStars}</span>
                  </div>
                )}
                {!w7Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Lock className="w-5 h-5 text-white/70" />
                    <span className="text-base font-bold text-white/70 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">Locked</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })()}

        {(() => {
          const w8 = WORLD_INFO[7];
          const w8Completed = Math.max(0, Math.min(LEVELS_PER_WORLD, progressIndex - w8.globalStart + 1));
          const w8Stars = getWorldStars(7, starsByLevel);
          const w8MaxStars = LEVELS_PER_WORLD * 3;
          const w8Unlocked = isWorldUnlocked(7, progressIndex, starsByLevel);
          const prevWorldName8 = WORLD_INFO[6]?.name || '';
          return (
            <motion.div
              whileTap={w8Unlocked ? { scale: 0.96 } : {}}
              onClick={() => w8Unlocked && setLocation("/worlds/8")}
              className={`relative transition-all ${w8Unlocked ? 'cursor-pointer hover:brightness-110' : 'opacity-50 cursor-not-allowed'}`}
              data-testid="button-cosmos"
            >
              <img src={cosmosBtnPng} alt="" className="w-full h-auto object-contain" draggable={false} />
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: '35px' }}>
                <span className="font-extrabold text-2xl text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] tracking-wide">Cosmos</span>
                <span className="text-base text-white/90 font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {w8Unlocked ? `11×11 Grid • ${w8Completed}/${LEVELS_PER_WORLD} Complete` : `Collect ${STARS_TO_UNLOCK_NEXT_WORLD} stars in ${prevWorldName8}`}
                </span>
                {w8Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    <span className="text-base font-bold text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">{w8Stars}/{w8MaxStars}</span>
                  </div>
                )}
                {!w8Unlocked && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Lock className="w-5 h-5 text-white/70" />
                    <span className="text-base font-bold text-white/70 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">Locked</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })()}
      </motion.div>
    </div>
  );
}
