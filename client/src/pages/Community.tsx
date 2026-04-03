import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Hammer, Compass } from "lucide-react";
import { Link } from "wouter";
import CommunityBuilder from "./CommunityBuilder";
import CommunityExplore from "./CommunityExplore";

export default function Community() {
  const params = new URLSearchParams(window.location.search);
  const initialTab = params.get("tab") === "build" ? "build" : "explore";
  const [tab, setTab] = useState<"build" | "explore">(initialTab);

  return (
    <div className="min-h-screen bg-transparent flex flex-col relative overflow-hidden">

      <div className="flex items-center gap-4 p-6 pb-2 relative z-10">
        <Link href="/" className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-800" data-testid="link-back-home">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold" data-testid="text-community-title">Community</h1>
      </div>

      <div className="flex gap-2 px-6 pt-2 pb-4 relative z-10">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => setTab("explore")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all border-2 ${
            tab === "explore"
              ? "bg-primary text-primary-foreground border-primary shadow-md"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
          }`}
          data-testid="button-tab-explore"
        >
          <Compass className="w-4 h-4" />
          Explore Levels
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => setTab("build")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all border-2 ${
            tab === "build"
              ? "bg-primary text-primary-foreground border-primary shadow-md"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
          }`}
          data-testid="button-tab-build"
        >
          <Hammer className="w-4 h-4" />
          Make Level
        </motion.button>
      </div>

      <div className="flex-1 relative z-10 overflow-auto">
        {tab === "explore" ? <CommunityExplore /> : <CommunityBuilder />}
      </div>
    </div>
  );
}
