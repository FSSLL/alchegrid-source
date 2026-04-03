import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Heart, Users, CheckCircle2, Trophy, Layers, Trash2, User, Eye, RefreshCw, Clock, Upload, Globe, Loader2, AlertTriangle } from "lucide-react";
import { useCommunityStore, communityLevelToGameLevel } from "../store/communityStore";
import { useGameStore } from "../store/gameStore";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

type ExploreFilter = "all" | "liked" | "mine" | "shared";

function formatCountdown(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function CommunityExplore() {
  const {
    getPublishedLevels,
    getAllBrowsableLevels,
    incrementPlays,
    toggleLike,
    deleteLevel,
    likedLevelIds,
    solvedLevelIds,
    syncStatus,
    remoteLevels,
    refreshRemoteLevels,
    fetchStatus,
  } = useCommunityStore();
  const { initGame } = useGameStore();
  const [, setLocation] = useLocation();
  const [filter, setFilter] = useState<ExploreFilter>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState({ queuedUploads: 0, queuedDeletes: 0, rateLimited: false, nextRefreshIn: 0 });
  const { toast } = useToast();

  useEffect(() => {
    refreshRemoteLevels();
    fetchStatus().then(setServerStatus);

    const refreshTimer = setInterval(() => {
      refreshRemoteLevels();
    }, 3 * 60 * 1000);

    const statusTimer = setInterval(() => {
      fetchStatus().then(setServerStatus);
    }, 10000);

    return () => {
      clearInterval(refreshTimer);
      clearInterval(statusTimer);
    };
  }, []);

  const allLevels = getAllBrowsableLevels();
  const localLevels = getPublishedLevels();
  const myLevels = localLevels.filter(l => l.createdByPlayer);
  const sharedLevels = remoteLevels.filter(l => !localLevels.some(ll => ll.id === l.id));

  const levels = filter === "liked"
    ? allLevels.filter(l => likedLevelIds.includes(l.id))
    : filter === "mine"
      ? myLevels
      : filter === "shared"
        ? sharedLevels
        : allLevels;

  const totalSolved = solvedLevelIds.filter(id => allLevels.some(l => l.id === id)).length;

  const handlePlay = (levelId: string) => {
    const cl = useCommunityStore.getState().getLevelById(levelId);
    if (!cl) return;
    incrementPlays(levelId);
    const gameLevel = communityLevelToGameLevel(cl);
    initGame(gameLevel);
    setLocation(`/community/play/${levelId}`);
  };

  const handleDelete = (id: string) => {
    deleteLevel(id);
    setConfirmDeleteId(null);
    toast({ title: "Level deleted", description: "Your level has been removed." });
  };

  const handleRefresh = async () => {
    if (syncStatus === 'syncing') return;
    await refreshRemoteLevels();
    const status = await fetchStatus();
    setServerStatus(status);
    toast({
      title: "Refreshed!",
      description: `${remoteLevels.length} community levels loaded.`,
    });
  };

  const hasQueue = serverStatus.queuedUploads > 0 || serverStatus.queuedDeletes > 0;

  return (
    <div className="px-6 pb-6 space-y-4 max-w-md mx-auto w-full">
      <div className="rounded-2xl p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">Community</span>
          </div>
          <div className="flex items-center gap-2">
            {serverStatus.rateLimited && (
              <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full" data-testid="text-rate-limited">
                <AlertTriangle className="w-3 h-3" />
                Rate limited
              </span>
            )}
            {hasQueue && (
              <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full" data-testid="text-queue-count">
                <Upload className="w-3 h-3" />
                {serverStatus.queuedUploads + serverStatus.queuedDeletes} queued
              </span>
            )}
            {serverStatus.nextRefreshIn > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground" data-testid="text-next-refresh">
                <Clock className="w-3 h-3" />
                {formatCountdown(serverStatus.nextRefreshIn)}
              </span>
            )}
            <button
              onClick={handleRefresh}
              disabled={syncStatus === 'syncing'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                syncStatus === 'syncing'
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-400 cursor-wait'
                  : 'bg-blue-500 text-white hover:bg-blue-600 shadow-sm'
              }`}
              data-testid="button-refresh"
            >
              {syncStatus === 'syncing' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              {syncStatus === 'syncing' ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1.5">
          Levels upload instantly. Auto-refreshes every 3 min.
          {remoteLevels.length > 0 && ` ${remoteLevels.length} shared level${remoteLevels.length !== 1 ? 's' : ''}.`}
        </p>
      </div>

      <div className="flex items-center gap-3 text-xs flex-wrap">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800">
          <Layers className="w-3.5 h-3.5 text-primary" />
          <span className="font-semibold" data-testid="text-total-levels">{allLevels.length}</span>
          <span className="text-muted-foreground">levels</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/30">
          <Trophy className="w-3.5 h-3.5 text-emerald-500" />
          <span className="font-semibold text-emerald-600 dark:text-emerald-400" data-testid="text-total-solved">{totalSolved}</span>
          <span className="text-muted-foreground">solved</span>
        </div>
        {likedLevelIds.length > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-900/30">
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span className="font-semibold text-rose-600 dark:text-rose-400" data-testid="text-total-liked">{likedLevelIds.length}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all border-2 ${
            filter === "all"
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
          }`}
          data-testid="button-filter-all"
        >
          All ({allLevels.length})
        </button>
        <button
          onClick={() => setFilter("shared")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all border-2 flex items-center justify-center gap-1 ${
            filter === "shared"
              ? "bg-blue-500 text-white border-blue-500"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
          }`}
          data-testid="button-filter-shared"
        >
          <Globe className="w-3 h-3" />
          Shared ({sharedLevels.length})
        </button>
        <button
          onClick={() => setFilter("liked")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all border-2 flex items-center justify-center gap-1 ${
            filter === "liked"
              ? "bg-rose-500 text-white border-rose-500"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
          }`}
          data-testid="button-filter-liked"
        >
          <Heart className="w-3 h-3" />
          Liked
        </button>
        <button
          onClick={() => setFilter("mine")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all border-2 flex items-center justify-center gap-1 ${
            filter === "mine"
              ? "bg-amber-500 text-white border-amber-500"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
          }`}
          data-testid="button-filter-mine"
        >
          <User className="w-3 h-3" />
          Mine ({myLevels.length})
        </button>
      </div>

      {levels.length === 0 && filter === "all" && (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold mb-2" data-testid="text-no-levels">No Levels Yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs">
            Be the first to create and publish a community level! Switch to the Make Level tab, or tap Refresh to load shared levels.
          </p>
        </div>
      )}

      {levels.length === 0 && filter === "shared" && (
        <div className="text-center py-10">
          <Globe className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No shared levels yet. Tap Refresh to check for new community levels.</p>
        </div>
      )}

      {levels.length === 0 && filter === "liked" && (
        <div className="text-center py-10">
          <Heart className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No liked levels yet. Tap the heart on any level to save it here.</p>
        </div>
      )}

      {levels.length === 0 && filter === "mine" && (
        <div className="text-center py-10">
          <User className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">You haven't published any levels yet. Switch to the Make Level tab to create one.</p>
        </div>
      )}

      <div className="space-y-3">
        {levels.map((level) => {
          const isSolved = solvedLevelIds.includes(level.id);
          const isLiked = likedLevelIds.includes(level.id);
          const isMine = level.createdByPlayer;
          const isConfirmingDelete = confirmDeleteId === level.id;

          return (
            <motion.div
              key={level.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              layout
              className={`rounded-2xl p-4 border shadow-sm transition-colors ${
                isSolved
                  ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800"
                  : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-800"
              }`}
              data-testid={`card-community-level-${level.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm truncate" data-testid={`text-level-name-${level.id}`}>
                      {level.name}
                    </h3>
                    {isSolved && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    )}
                    {!isMine && (
                      <Globe className="w-3 h-3 text-blue-400 flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span>{level.size}x{level.size}</span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {level.plays}
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3" /> {level.likes}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => toggleLike(level.id)}
                    className={`p-2 rounded-full transition-all ${
                      isLiked
                        ? "text-rose-500 bg-rose-50 dark:bg-rose-900/30"
                        : "text-slate-400 hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                    }`}
                    data-testid={`button-like-${level.id}`}
                  >
                    <Heart className={`w-5 h-5 ${isLiked ? "fill-rose-500" : ""}`} />
                  </motion.button>
                  {isMine && filter === "mine" && (
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setConfirmDeleteId(isConfirmingDelete ? null : level.id)}
                      className={`p-2 rounded-full transition-all ${
                        isConfirmingDelete
                          ? "text-white bg-rose-500"
                          : "text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-700"
                      }`}
                      data-testid={`button-delete-${level.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  )}
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handlePlay(level.id)}
                    className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-semibold text-sm shadow-sm hover:shadow-md transition-all"
                    data-testid={`button-play-community-${level.id}`}
                  >
                    {isSolved ? "Replay" : "Play"}
                  </motion.button>
                </div>
              </div>

              <AnimatePresence>
                {isConfirmingDelete && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 pt-3 border-t border-rose-200 dark:border-rose-800 flex items-center justify-between"
                  >
                    <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold">Delete this level permanently?</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1 text-xs rounded-lg bg-slate-100 dark:bg-slate-700 font-semibold"
                        data-testid={`button-cancel-delete-${level.id}`}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDelete(level.id)}
                        className="px-3 py-1 text-xs rounded-lg bg-rose-500 text-white font-semibold"
                        data-testid={`button-confirm-delete-${level.id}`}
                      >
                        Delete
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
