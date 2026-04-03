import type { Express } from "express";
import type { Server } from "http";
import { createHash } from "crypto";
import {
  ensureRepo,
  publishLevelToGithub,
  fetchAllCommunityLevels,
  fetchCommunityLevel,
  deleteLevelFromGithub,
  fetchCommunityIndex,
} from "./github";
import { storage } from "./storage";
import { insertHardcoreScoreSchema, insertEndlessScoreSchema } from "@shared/schema";

const GIFT_CODE_SALT = "EL3M_G1FT_2026";

function hashCode(code: string): string {
  return createHash("sha256")
    .update(GIFT_CODE_SALT + code.toUpperCase().trim())
    .digest("hex");
}

const REFRESH_INTERVAL_MS = 3 * 60 * 1000;
const QUEUE_DRAIN_INTERVAL_MS = 60 * 60 * 1000;
const QUEUE_DRAIN_BATCH = 60;

let lastRefreshAt: number = 0;
let cachedLevels: any[] = [];
let rateLimitedUntil: number = 0;
let queuedUploads: any[] = [];
let queuedDeletes: string[] = [];
let lastQueueDrainAt: number = 0;

async function refreshLevelsCache() {
  try {
    cachedLevels = await fetchAllCommunityLevels();
    lastRefreshAt = Date.now();
  } catch {
  }
}

async function drainQueue() {
  if (queuedUploads.length === 0 && queuedDeletes.length === 0) return;
  if (Date.now() < rateLimitedUntil) return;

  const uploadsToProcess = queuedUploads.splice(0, QUEUE_DRAIN_BATCH);
  for (const level of uploadsToProcess) {
    try {
      await publishLevelToGithub(level);
    } catch (e: any) {
      if (e.status === 403 || e.status === 429) {
        queuedUploads.unshift(level, ...uploadsToProcess.slice(uploadsToProcess.indexOf(level) + 1));
        rateLimitedUntil = Date.now() + QUEUE_DRAIN_INTERVAL_MS;
        return;
      }
    }
  }

  const deletesToProcess = queuedDeletes.splice(0, QUEUE_DRAIN_BATCH - uploadsToProcess.length);
  for (const id of deletesToProcess) {
    try {
      await deleteLevelFromGithub(id);
    } catch (e: any) {
      if (e.status === 403 || e.status === 429) {
        queuedDeletes.unshift(id, ...deletesToProcess.slice(deletesToProcess.indexOf(id) + 1));
        rateLimitedUntil = Date.now() + QUEUE_DRAIN_INTERVAL_MS;
        return;
      }
    }
  }

  lastQueueDrainAt = Date.now();
  await refreshLevelsCache();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/community/status", (_req, res) => {
    const now = Date.now();
    const nextRefreshIn = lastRefreshAt === 0 ? 0 : Math.max(0, REFRESH_INTERVAL_MS - (now - lastRefreshAt));
    res.json({
      ok: true,
      levelCount: cachedLevels.length,
      nextRefreshIn,
      queuedUploads: queuedUploads.length,
      queuedDeletes: queuedDeletes.length,
      rateLimited: now < rateLimitedUntil,
      rateLimitedUntil: rateLimitedUntil > now ? rateLimitedUntil - now : 0,
    });
  });

  app.post("/api/community/init", async (_req, res) => {
    try {
      const result = await ensureRepo();
      res.json({ ok: true, ...result });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.post("/api/community/publish", async (req, res) => {
    try {
      const level = req.body;
      if (!level || !level.id || !level.name) {
        return res.status(400).json({ ok: false, error: "Invalid level data" });
      }

      if (Date.now() < rateLimitedUntil) {
        queuedUploads.push(level);
        return res.json({ ok: true, queued: true, message: "Rate limited — level queued for later upload" });
      }

      try {
        await publishLevelToGithub(level);
        res.json({ ok: true, queued: false });
      } catch (e: any) {
        if (e.status === 403 || e.status === 429) {
          rateLimitedUntil = Date.now() + QUEUE_DRAIN_INTERVAL_MS;
          queuedUploads.push(level);
          res.json({ ok: true, queued: true, message: "Rate limited — level queued for later upload" });
        } else {
          throw e;
        }
      }
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.get("/api/community/levels", async (_req, res) => {
    try {
      const now = Date.now();
      if (now - lastRefreshAt >= REFRESH_INTERVAL_MS || cachedLevels.length === 0) {
        await refreshLevelsCache();
      }
      res.json({ ok: true, levels: cachedLevels });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.get("/api/community/index", async (_req, res) => {
    try {
      const index = await fetchCommunityIndex();
      res.json({ ok: true, index });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.get("/api/community/levels/:id", async (req, res) => {
    try {
      const level = await fetchCommunityLevel(req.params.id);
      if (!level) {
        return res.status(404).json({ ok: false, error: "Level not found" });
      }
      res.json({ ok: true, level });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.delete("/api/community/levels/:id", async (req, res) => {
    try {
      const id = req.params.id;

      if (Date.now() < rateLimitedUntil) {
        queuedDeletes.push(id);
        return res.json({ ok: true, queued: true });
      }

      try {
        await deleteLevelFromGithub(id);
        res.json({ ok: true, queued: false });
      } catch (e: any) {
        if (e.status === 403 || e.status === 429) {
          rateLimitedUntil = Date.now() + QUEUE_DRAIN_INTERVAL_MS;
          queuedDeletes.push(id);
          res.json({ ok: true, queued: true });
        } else {
          throw e;
        }
      }
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.get("/api/leaderboard/hardcore", async (_req, res) => {
    try {
      const entries = await storage.getHardcoreLeaderboard();
      res.json({ ok: true, entries });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.post("/api/leaderboard/hardcore", async (req, res) => {
    try {
      const parsed = insertHardcoreScoreSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ ok: false, error: "Invalid score data" });
      }
      if (parsed.data.levelReached < 1) {
        return res.status(400).json({ ok: false, error: "Must reach at least level 1" });
      }
      const entry = await storage.addHardcoreScore(parsed.data);
      res.json({ ok: true, entry });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.get("/api/leaderboard/endless", async (_req, res) => {
    try {
      const entries = await storage.getEndlessLeaderboard();
      res.json({ ok: true, entries });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.post("/api/leaderboard/endless", async (req, res) => {
    try {
      const parsed = insertEndlessScoreSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ ok: false, error: "Invalid score data" });
      }
      if (parsed.data.totalScore < 0) {
        return res.status(400).json({ ok: false, error: "Cannot submit negative score" });
      }
      if (parsed.data.levelsCompleted < 1) {
        return res.status(400).json({ ok: false, error: "Must complete at least 1 level" });
      }
      const entry = await storage.addEndlessScore(parsed.data);
      res.json({ ok: true, entry });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.post("/api/redeem", async (req, res) => {
    try {
      const { code } = req.body;
      if (!code || typeof code !== "string") {
        return res.status(400).json({ ok: false, error: "No code provided" });
      }
      const hash = hashCode(code);
      const result = await storage.redeemGiftCode(hash);
      if (!result.found) {
        return res.json({ ok: false, error: "Invalid code." });
      }
      if (result.redeemed) {
        return res.json({ ok: false, error: "This code has already been redeemed." });
      }
      if (result.isMaster) {
        return res.json({ ok: true, master: true, hints: 0, message: "Master code activated! Unlimited hints unlocked!" });
      }
      return res.json({ ok: true, master: false, hints: result.hints, message: `Code redeemed! You received ${result.hints} hint${result.hints > 1 ? "s" : ""}!` });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: "Something went wrong. Try again." });
    }
  });

  setInterval(() => {
    drainQueue();
  }, QUEUE_DRAIN_INTERVAL_MS);

  return httpServer;
}
