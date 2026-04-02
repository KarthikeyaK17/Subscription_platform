import { describe, expect, it } from "vitest";
import { calculatePrizePools, calculateUserFunding } from "@/lib/billing/prize-pool";
import {
  countPositionalMatches,
  generateWinningScores,
  normalizeScoreSet,
  pickWeightedScore,
} from "@/lib/draws/engine";

describe("billing calculations", () => {
  it("splits charity funding before the prize pool", () => {
    expect(calculateUserFunding(1900, 18)).toEqual({
      charityAmount: 342,
      netAmount: 1558,
    });
  });

  it("splits prize tiers with remainder retained in match 3", () => {
    expect(calculatePrizePools(10000, 2500)).toEqual({
      total: 12500,
      match5: 5000,
      match4: 4375,
      match3: 3125,
    });
  });
});

describe("draw engine", () => {
  it("counts exact positional matches", () => {
    expect(countPositionalMatches([35, 31, 34, 30, 33], [35, 31, 34, 28, 33])).toBe(4);
  });

  it("produces deterministic weighted scores", () => {
    const score = pickWeightedScore([30, 30, 32, 35], () => 0.1);
    expect(score).toBe(30);
  });

  it("creates a deterministic algorithmic line", () => {
    expect(
      generateWinningScores("algorithmic", [
        [35, 31, 34, 30, 33],
        [35, 29, 34, 28, 33],
        [32, 31, 28, 30, 30],
      ]),
    ).toHaveLength(5);
  });

  it("normalizes the latest 5 scores in reverse date order", () => {
    expect(
      normalizeScoreSet([
        { id: "1", userId: "a", scoreDate: "2026-03-03", stablefordScore: 31, createdAt: "2026-03-03T12:00:00Z" },
        { id: "2", userId: "a", scoreDate: "2026-03-10", stablefordScore: 35, createdAt: "2026-03-10T12:00:00Z" },
      ]),
    ).toEqual([35, 31]);
  });
});
