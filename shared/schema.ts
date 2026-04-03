import { z } from "zod";
import { pgTable, serial, varchar, integer, bigint, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const hardcoreLeaderboard = pgTable("hardcore_leaderboard", {
  id: serial("id").primaryKey(),
  playerName: varchar("player_name", { length: 20 }).notNull().default("Anonymous"),
  levelReached: integer("level_reached").notNull(),
  totalTimeMs: bigint("total_time_ms", { mode: "number" }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const endlessLeaderboard = pgTable("endless_leaderboard", {
  id: serial("id").primaryKey(),
  playerName: varchar("player_name", { length: 20 }).notNull().default("Anonymous"),
  totalScore: integer("total_score").notNull(),
  levelsCompleted: integer("levels_completed").notNull(),
  totalMistakes: integer("total_mistakes").notNull().default(0),
  totalTimeMs: bigint("total_time_ms", { mode: "number" }).notNull(),
  highestGrid: integer("highest_grid").notNull().default(4),
  createdAt: timestamp("created_at").defaultNow(),
});

export const giftCodes = pgTable("gift_codes", {
  id: serial("id").primaryKey(),
  codeHash: varchar("code_hash", { length: 64 }).notNull().unique(),
  hints: integer("hints").notNull().default(0),
  isMaster: boolean("is_master").notNull().default(false),
  redeemed: boolean("redeemed").notNull().default(false),
  redeemedAt: timestamp("redeemed_at"),
});

export const insertHardcoreScoreSchema = createInsertSchema(hardcoreLeaderboard).omit({ id: true, createdAt: true });
export const insertEndlessScoreSchema = createInsertSchema(endlessLeaderboard).omit({ id: true, createdAt: true });

export type HardcoreScore = typeof hardcoreLeaderboard.$inferSelect;
export type InsertHardcoreScore = z.infer<typeof insertHardcoreScoreSchema>;
export type EndlessScore = typeof endlessLeaderboard.$inferSelect;
export type InsertEndlessScore = z.infer<typeof insertEndlessScoreSchema>;

export const elementIdSchema = z.string();

export const cellCoordSchema = z.object({
  row: z.number(),
  col: z.number()
});

export const zoneSchema = z.object({
  id: z.string(),
  recipeName: z.string(),
  ingredients: z.array(z.string()),
  cells: z.array(cellCoordSchema)
});

export const levelSchema = z.object({
  id: z.string(),
  worldId: z.string(),
  size: z.number(),
  elements: z.array(z.string()),
  zones: z.array(zoneSchema),
  canonicalSolution: z.array(z.array(z.string())),
  starThresholds: z.object({
    three: z.number(),
    two: z.number()
  })
});

export type ElementID = z.infer<typeof elementIdSchema>;
export type CellCoord = z.infer<typeof cellCoordSchema>;
export type Zone = z.infer<typeof zoneSchema>;
export type Level = z.infer<typeof levelSchema>;

export type LevelState = {
  board: (ElementID | null)[][];
  hintedCells: Record<string, ElementID>;
  adHintUsed: boolean;
  paidHintsUsed: number;
  startTime: number;
};

export type PlayerState = {
  coins: number;
  hintBalance: number;
  lastDailyFreeHint: string;
  lastDailyAdHint: string;
};
