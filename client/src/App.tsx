import { useState, useRef, useCallback } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "./pages/Home";
import Game from "./pages/Game";
import WorldSelect from "./pages/WorldSelect";
import WorldLevels from "./pages/WorldLevels";
import Settings from "./pages/Settings";
import Community from "./pages/Community";
import CommunityPlay from "./pages/CommunityPlay";
import CommunityTest from "./pages/CommunityTest";
import Catalog from "./pages/Catalog";
import Hardcore from "./pages/Hardcore";
import HardcoreGame from "./pages/HardcoreGame";
import Endless from "./pages/Endless";
import EndlessGame from "./pages/EndlessGame";
import Tutorial from "./pages/Tutorial";
import gameBgPath from "@assets/5E4BE7C0-FFE3-4E50-9702-1224F230B569_1772165562320.png";

const INTRO_SEEN_KEY = "alchegrid-intro-seen";

function IntroVideo({ onFinish }: { onFinish: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [fading, setFading] = useState(false);
  const fadeStarted = useRef(false);

  const triggerFadeOut = useCallback(() => {
    if (fadeStarted.current) return;
    fadeStarted.current = true;
    setFading(true);
    setTimeout(() => {
      if (videoRef.current) videoRef.current.pause();
      onFinish();
    }, 800);
  }, [onFinish]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.duration - video.currentTime <= 1) {
      triggerFadeOut();
    }
  }, [triggerFadeOut]);

  const handleEnd = useCallback(() => {
    triggerFadeOut();
  }, [triggerFadeOut]);

  const handleSkip = useCallback(() => {
    triggerFadeOut();
  }, [triggerFadeOut]);

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black flex items-center justify-center transition-opacity duration-[800ms]"
      style={{ opacity: fading ? 0 : 1 }}
    >
      <video
        ref={videoRef}
        src="/intro.mp4"
        autoPlay
        muted
        playsInline
        onEnded={handleEnd}
        onTimeUpdate={handleTimeUpdate}
        className="w-full object-cover"
        style={{ minHeight: '100vh' }}
        data-testid="intro-video"
      />
      <button
        onClick={handleSkip}
        className="absolute top-6 right-6 px-4 py-1.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white text-sm font-medium rounded-full transition-colors"
        data-testid="button-skip-intro"
      >
        Skip
      </button>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/worlds" component={WorldSelect} />
      <Route path="/worlds/:worldNumber" component={WorldLevels} />
      <Route path="/game/:globalLevel" component={Game} />
      <Route path="/community" component={Community} />
      <Route path="/community/test" component={CommunityTest} />
      <Route path="/community/play/:levelId" component={CommunityPlay} />
      <Route path="/catalog" component={Catalog} />
      <Route path="/hardcore" component={Hardcore} />
      <Route path="/hardcore/play" component={HardcoreGame} />
      <Route path="/endless" component={Endless} />
      <Route path="/endless/play" component={EndlessGame} />
      <Route path="/tutorial" component={Tutorial} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {showIntro && <IntroVideo onFinish={() => setShowIntro(false)} />}
        <div className="fixed inset-0 z-0">
          <img
            src={gameBgPath}
            alt=""
            className="w-full h-full object-cover"
            draggable={false}
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <div className="relative z-10 min-h-screen overflow-y-auto">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
