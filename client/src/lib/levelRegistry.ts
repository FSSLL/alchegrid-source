import { Level } from "./types";
import { ALL_LEVELS } from "../data/allLevels";

export const LEVELS_PER_WORLD = 30;
export const TOTAL_WORLDS = 8;

export interface WorldInfo {
  id: string;
  name: string;
  worldNumber: number;
  size: number;
  elements: string[];
  available: boolean;
  globalStart: number;
  globalEnd: number;
}

export const WORLD_INFO: WorldInfo[] = [
  { id: "world1", name: "Nature Lab", worldNumber: 1, size: 4, elements: ["Wind", "Earth", "Fire", "Water"], available: true, globalStart: 1, globalEnd: 30 },
  { id: "world2", name: "Materials Workshop", worldNumber: 2, size: 5, elements: ["Wood", "Metal", "Glass", "Rubber", "Plastic"], available: true, globalStart: 31, globalEnd: 60 },
  { id: "world3", name: "Machines & Power", worldNumber: 3, size: 6, elements: ["Metal", "Rubber", "Plastic", "Glass", "Electricity", "Fuel"], available: true, globalStart: 61, globalEnd: 90 },
  { id: "world4", name: "Chemistry Lab", worldNumber: 4, size: 7, elements: ["Water", "Heat", "Gas", "Carbon", "Metal", "Acid", "Base"], available: true, globalStart: 91, globalEnd: 120 },
  { id: "world5", name: "Quantum Realm", worldNumber: 5, size: 8, elements: ["Particle", "Wave", "Energy", "Void", "Spin", "Field", "Observer", "Charge"], available: true, globalStart: 121, globalEnd: 150 },
  { id: "world6", name: "Biology", worldNumber: 6, size: 9, elements: ["Cell", "Water", "Light", "Carbon", "Oxygen", "Nitrogen", "Heat", "Acid", "Enzyme"], available: true, globalStart: 151, globalEnd: 180 },
  { id: "world7", name: "Civilization", worldNumber: 7, size: 10, elements: ["Stone", "Wood", "Metal", "Fire", "Knowledge", "Labor", "Time", "Soil", "Water", "Spirit"], available: true, globalStart: 181, globalEnd: 210 },
  { id: "world8", name: "Cosmos", worldNumber: 8, size: 11, elements: ["Void", "Light", "Gravity", "Plasma", "Dust", "Ice", "Time", "Magnetism", "Radiation", "Gas", "Dark Matter"], available: true, globalStart: 211, globalEnd: 240 },
];

export function globalToWorld(globalLevel: number): { worldIndex: number; levelInWorld: number } {
  const worldIndex = Math.floor((globalLevel - 1) / LEVELS_PER_WORLD);
  const levelInWorld = ((globalLevel - 1) % LEVELS_PER_WORLD) + 1;
  return { worldIndex, levelInWorld };
}

export function worldToGlobal(worldIndex: number, levelInWorld: number): number {
  return worldIndex * LEVELS_PER_WORLD + levelInWorld;
}

export function getLevelData(globalLevel: number): Level | null {
  if (globalLevel < 1 || globalLevel > ALL_LEVELS.length) return null;
  return ALL_LEVELS[globalLevel - 1];
}

export const STARS_TO_UNLOCK_NEXT_WORLD = 60;

export function getWorldStars(worldIndex: number, starsByLevel: Record<number, number>): number {
  const world = WORLD_INFO[worldIndex];
  if (!world) return 0;
  let total = 0;
  for (let g = world.globalStart; g <= world.globalEnd; g++) {
    total += starsByLevel[g] || 0;
  }
  return total;
}

export function isWorldUnlocked(worldIndex: number, progressIndex: number, starsByLevel: Record<number, number>): boolean {
  return true; // DEV: all worlds unlocked for testing
  if (worldIndex === 0) return true;
  const prevWorld = WORLD_INFO[worldIndex - 1];
  if (!prevWorld) return false;
  const prevWorldCompleted = progressIndex >= prevWorld.globalEnd;
  const prevWorldStars = getWorldStars(worldIndex - 1, starsByLevel);
  return prevWorldCompleted || prevWorldStars >= STARS_TO_UNLOCK_NEXT_WORLD;
}
