import { calculatePrizePools, calculateUserFunding } from "@/lib/billing/prize-pool";
import type { DrawMode, MatchTier, Score, Subscription } from "@/types/domain";

export function scoreTier(matchedCount: number): MatchTier | null {
  if (matchedCount >= 5) return "match_5";
  if (matchedCount === 4) return "match_4";
  if (matchedCount === 3) return "match_3";
  return null;
}

export function countPositionalMatches(snapshot: number[], winningScores: number[]) {
  return snapshot.reduce((count, score, index) => {
    return count + (winningScores[index] === score ? 1 : 0);
  }, 0);
}

export function pickWeightedScore(scoresAtPosition: number[], seededRng: () => number) {
  const counts = new Map<number, number>();
  for (const score of scoresAtPosition) {
    counts.set(score, (counts.get(score) ?? 0) + 1);
  }

  const weighted = [...counts.entries()].sort((a, b) => a[0] - b[0]);
  const totalWeight = weighted.reduce((sum, [, count]) => sum + count, 0);

  let cursor = seededRng() * totalWeight;
  for (const [score, weight] of weighted) {
    cursor -= weight;
    if (cursor <= 0) {
      return score;
    }
  }

  return weighted[weighted.length - 1]?.[0] ?? 1;
}

export function createSeededRng(seed: number) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;

  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

export function generateWinningScores(mode: DrawMode, scoreSets: number[][], seed = 20260401) {
  const rng = createSeededRng(seed);

  if (!scoreSets.length) return [20, 24, 28, 30, 34];

  if (mode === "random") {
    const randomSet = scoreSets[Math.floor(rng() * scoreSets.length)] ?? scoreSets[0];
    return [...randomSet];
  }

  return Array.from({ length: 5 }, (_, index) =>
    pickWeightedScore(
      scoreSets.map((set) => set[index]).filter((value): value is number => typeof value === "number"),
      rng,
    ),
  );
}

export function buildDrawFinancials(
  subscriptions: Array<Subscription & { charityPercentage: number; planPrice: number }>, 
  rolloverCents: number
) {
  const totals = subscriptions.reduce(
    (acc, subscription) => {
      const price = subscription.status === "active" ? subscription.planPrice : 0;
      const funding = calculateUserFunding(price, subscription.charityPercentage);

      acc.grossSubscriptionPool += price;
      acc.charityTotal += funding.charityAmount;
      acc.netPool += funding.netAmount;
      return acc;
    },
    { grossSubscriptionPool: 0, charityTotal: 0, netPool: 0 },
  );

  // According to PRD, prize pool distribution is 40/35/25 of the net pool
  const prizePools = calculatePrizePools(totals.netPool, rolloverCents);
  return { ...totals, prizePools };
}

export function normalizeScoreSet(scores: Score[]) {
  return [...scores]
    .sort((a, b) => {
      if (a.scoreDate === b.scoreDate) {
        return b.createdAt.localeCompare(a.createdAt);
      }
      return b.scoreDate.localeCompare(a.scoreDate);
    })
    .slice(0, 5)
    .map((score) => score.stablefordScore);
}
