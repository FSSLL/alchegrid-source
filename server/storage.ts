import { db } from "./db";
import { hardcoreLeaderboard, endlessLeaderboard, giftCodes } from "@shared/schema";
import type { InsertHardcoreScore, InsertEndlessScore, HardcoreScore, EndlessScore } from "@shared/schema";
import { desc, asc, eq } from "drizzle-orm";

export interface IStorage {
  getHardcoreLeaderboard(): Promise<HardcoreScore[]>;
  addHardcoreScore(score: InsertHardcoreScore): Promise<HardcoreScore>;
  getEndlessLeaderboard(): Promise<EndlessScore[]>;
  addEndlessScore(score: InsertEndlessScore): Promise<EndlessScore>;
  redeemGiftCode(codeHash: string): Promise<{ found: boolean; redeemed: boolean; hints: number; isMaster: boolean }>;
}

export class DatabaseStorage implements IStorage {
  async getHardcoreLeaderboard(): Promise<HardcoreScore[]> {
    return db
      .select()
      .from(hardcoreLeaderboard)
      .orderBy(desc(hardcoreLeaderboard.levelReached), asc(hardcoreLeaderboard.totalTimeMs))
      .limit(100);
  }

  async addHardcoreScore(score: InsertHardcoreScore): Promise<HardcoreScore> {
    const [result] = await db.insert(hardcoreLeaderboard).values(score).returning();
    return result;
  }

  async getEndlessLeaderboard(): Promise<EndlessScore[]> {
    return db
      .select()
      .from(endlessLeaderboard)
      .orderBy(desc(endlessLeaderboard.totalScore), asc(endlessLeaderboard.totalMistakes), asc(endlessLeaderboard.totalTimeMs))
      .limit(100);
  }

  async addEndlessScore(score: InsertEndlessScore): Promise<EndlessScore> {
    const [result] = await db.insert(endlessLeaderboard).values(score).returning();
    return result;
  }

  async redeemGiftCode(codeHash: string): Promise<{ found: boolean; redeemed: boolean; hints: number; isMaster: boolean }> {
    const [row] = await db.select().from(giftCodes).where(eq(giftCodes.codeHash, codeHash)).limit(1);
    if (!row) return { found: false, redeemed: false, hints: 0, isMaster: false };
    if (row.redeemed) return { found: true, redeemed: true, hints: 0, isMaster: false };

    await db
      .update(giftCodes)
      .set({ redeemed: true, redeemedAt: new Date() })
      .where(eq(giftCodes.id, row.id));

    return { found: true, redeemed: false, hints: row.hints, isMaster: row.isMaster };
  }
}

export const storage = new DatabaseStorage();
