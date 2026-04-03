import { useEffect } from "react";
import { useLocation } from "wouter";
import { useGameStore } from "../store/gameStore";
import { useCommunityStore } from "../store/communityStore";
import Game from "./Game";

export default function CommunityTest() {
  const { status, board } = useGameStore();
  const { setSolution, markSolved } = useCommunityStore();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (status === "won" && board.length > 0) {
      const solution = board.map(row => row.map(cell => cell || ""));
      setSolution(solution);
      markSolved();
    }
  }, [status]);

  return <Game isCommunityLevel backPath="/community?tab=build" />;
}
