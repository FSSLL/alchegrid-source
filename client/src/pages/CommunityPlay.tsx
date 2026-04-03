import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useCommunityStore, communityLevelToGameLevel } from "../store/communityStore";
import { useGameStore } from "../store/gameStore";
import Game from "./Game";

export default function CommunityPlay() {
  const params = useParams<{ levelId: string }>();
  const [, setLocation] = useLocation();
  const { getLevelById, markLevelSolved } = useCommunityStore();
  const { initGame, level, status } = useGameStore();

  useEffect(() => {
    if (!params.levelId) return;
    const cl = getLevelById(params.levelId);
    if (!cl) {
      setLocation("/community");
      return;
    }
    if (!level || level.id !== cl.id) {
      const gameLevel = communityLevelToGameLevel(cl);
      initGame(gameLevel);
    }
  }, [params.levelId]);

  useEffect(() => {
    if (status === "won" && params.levelId) {
      markLevelSolved(params.levelId);
    }
  }, [status, params.levelId]);

  return <Game isCommunityLevel backPath="/community" />;
}
