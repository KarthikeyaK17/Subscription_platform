import type {
  AnalyticsSnapshot,
  Charity,
  DashboardData,
  Draw,
  DrawEntry,
  Payout,
  Profile,
  Score,
  Subscription,
  SubscriptionPlan,
  Winner,
} from "@/types/domain";

export const charities: Charity[] = [
  {
    id: "charity-1",
    name: "First Tee Futures",
    slug: "first-tee-futures",
    description:
      "Funds after-school golf access, mentoring, and confidence-building for young players in underserved communities.",
    websiteUrl: "https://example.org/first-tee-futures",
    logoUrl:
      "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=400&q=80",
    countryCode: "US",
    category: "Youth Sports",
    isActive: true,
  },
  {
    id: "charity-2",
    name: "Clean Water Commons",
    slug: "clean-water-commons",
    description:
      "Builds resilient water systems and community sanitation programs across rural regions.",
    websiteUrl: "https://example.org/clean-water-commons",
    logoUrl:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80",
    countryCode: "GB",
    category: "Water Access",
    isActive: true,
  },
  {
    id: "charity-3",
    name: "Open Fairways Health Fund",
    slug: "open-fairways-health-fund",
    description:
      "Provides preventative screenings and care navigation for families living far from specialist services.",
    websiteUrl: "https://example.org/open-fairways-health-fund",
    logoUrl:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=400&q=80",
    countryCode: "AU",
    category: "Healthcare",
    isActive: true,
  },
];

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "plan-monthly-usd",
    code: "monthly-usd",
    name: "Monthly Impact",
    billingInterval: "month",
    currency: "USD",
    unitAmount: 1900,
    stripePriceId: "price_monthly_usd",
    countryCode: "US",
    isActive: true,
  },
  {
    id: "plan-yearly-usd",
    code: "yearly-usd",
    name: "Yearly Impact",
    billingInterval: "year",
    currency: "USD",
    unitAmount: 19900,
    stripePriceId: "price_yearly_usd",
    countryCode: "US",
    isActive: true,
  },
];

export const demoProfile: Profile = {
  id: "user-demo",
  email: "member@fairwayforgood.com",
  fullName: "Avery Morgan",
  role: "user",
  countryCode: "US",
  preferredCurrency: "USD",
  selectedCharityId: charities[0].id,
  charityPercentage: 18,
  marketingOptIn: true,
};

export const adminProfile: Profile = {
  ...demoProfile,
  id: "admin-demo",
  email: "admin@fairwayforgood.com",
  fullName: "Jordan Lee",
  role: "admin",
};

export const scores: Score[] = [
  { id: "score-1", userId: demoProfile.id, scoreDate: "2026-03-28", stablefordScore: 35, createdAt: "2026-03-28T09:00:00.000Z" },
  { id: "score-2", userId: demoProfile.id, scoreDate: "2026-03-21", stablefordScore: 31, createdAt: "2026-03-21T09:00:00.000Z" },
  { id: "score-3", userId: demoProfile.id, scoreDate: "2026-03-13", stablefordScore: 34, createdAt: "2026-03-13T09:00:00.000Z" },
  { id: "score-4", userId: demoProfile.id, scoreDate: "2026-03-06", stablefordScore: 30, createdAt: "2026-03-06T09:00:00.000Z" },
  { id: "score-5", userId: demoProfile.id, scoreDate: "2026-02-27", stablefordScore: 33, createdAt: "2026-02-27T09:00:00.000Z" },
];

export const subscription: Subscription = {
  id: "sub-1",
  userId: demoProfile.id,
  stripeCustomerId: "cus_demo",
  stripeSubscriptionId: "sub_demo",
  planId: subscriptionPlans[0].id,
  status: "active",
  currentPeriodStart: "2026-03-01T00:00:00.000Z",
  currentPeriodEnd: "2026-04-14T00:00:00.000Z",
  cancelAtPeriodEnd: false,
  canceledAt: null,
};

export const currentDraw: Draw = {
  id: "draw-2026-03",
  drawMonth: "2026-03-01",
  mode: "algorithmic",
  status: "published",
  winningScores: [35, 31, 34, 28, 33],
  activeUserCount: 482,
  grossSubscriptionPool: 915800,
  charityTotal: 151400,
  prizePoolTotal: 382788,
  rolloverFromPrevious: 36000,
  prizePoolMatch5: 153115,
  prizePoolMatch4: 133975,
  prizePoolMatch3: 95798,
  executedAt: "2026-03-31T20:00:00.000Z",
  publishedAt: "2026-03-31T20:15:00.000Z",
  notes: "Algorithmic draw weighted by March score frequency.",
};

export const drawEntries: DrawEntry[] = [
  {
    id: "entry-1",
    drawId: currentDraw.id,
    userId: demoProfile.id,
    scoreSnapshot: scores.map((score) => score.stablefordScore),
    matchedCount: 4,
  },
];

export const winners: Winner[] = [
  {
    id: "winner-1",
    drawId: currentDraw.id,
    userId: demoProfile.id,
    drawEntryId: drawEntries[0].id,
    tier: "match_4",
    prizeAmount: 44658,
    status: "proof_submitted",
    proofStoragePath: "winner-proofs/winner-1/demo-proof.jpg",
    proofUploadedAt: "2026-03-31T23:10:00.000Z",
  },
];

export const payouts: Payout[] = [
  {
    id: "payout-1",
    winnerId: winners[0].id,
    payoutStatus: "processing",
    amount: winners[0].prizeAmount,
    currency: "USD",
    provider: "manual",
    externalReference: null,
    paidAt: null,
  },
];

export const dashboardData: DashboardData = {
  profile: demoProfile,
  subscription,
  plan: subscriptionPlans[0],
  selectedCharity: charities[0],
  scores,
  draw: currentDraw,
  winners,
  payouts,
};

export const analyticsSnapshot: AnalyticsSnapshot = {
  totalUsers: 824,
  activeSubscribers: 482,
  monthlyPrizePool: 382788,
  charityContributions: 151400,
  pendingVerifications: 12,
};
