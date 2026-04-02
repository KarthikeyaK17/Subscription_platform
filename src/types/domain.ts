export type AppRole = "user" | "admin";
export type SubscriptionStatus =
  | "incomplete"
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "unpaid"
  | "inactive";
export type BillingInterval = "month" | "year";
export type DrawStatus = "draft" | "simulated" | "published" | "archived";
export type DrawMode = "random" | "algorithmic";
export type MatchTier = "match_5" | "match_4" | "match_3";
export type WinnerStatus = "pending_proof" | "proof_submitted" | "approved" | "rejected";
export type PayoutStatus = "pending" | "processing" | "paid" | "failed";

export interface Charity {
  id: string;
  name: string;
  slug: string;
  description: string;
  websiteUrl: string;
  logoUrl: string;
  countryCode: string;
  category: string;
  isActive: boolean;
}

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  role: AppRole;
  countryCode: string;
  preferredCurrency: string;
  selectedCharityId: string;
  charityPercentage: number;
  marketingOptIn: boolean;
}

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  billingInterval: BillingInterval;
  currency: string;
  unitAmount: number;
  stripePriceId: string;
  countryCode: string;
  isActive: boolean;
}

export interface Subscription {
  id: string;
  userId: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  planId: string;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
}

export interface Score {
  id: string;
  userId: string;
  scoreDate: string;
  stablefordScore: number;
  createdAt: string;
}

export interface Draw {
  id: string;
  drawMonth: string;
  mode: DrawMode;
  status: DrawStatus;
  winningScores: number[];
  activeUserCount: number;
  grossSubscriptionPool: number;
  charityTotal: number;
  prizePoolTotal: number;
  rolloverFromPrevious: number;
  prizePoolMatch5: number;
  prizePoolMatch4: number;
  prizePoolMatch3: number;
  executedAt: string | null;
  publishedAt: string | null;
  notes?: string;
}

export interface DrawEntry {
  id: string;
  drawId: string;
  userId: string;
  scoreSnapshot: number[];
  matchedCount: number;
}

export interface Winner {
  id: string;
  drawId: string;
  userId: string;
  drawEntryId: string;
  tier: MatchTier;
  prizeAmount: number;
  status: WinnerStatus;
  proofStoragePath: string | null;
  proofUploadedAt: string | null;
  rejectionReason?: string | null;
}

export interface Payout {
  id: string;
  winnerId: string;
  payoutStatus: PayoutStatus;
  amount: number;
  currency: string;
  provider: string;
  externalReference: string | null;
  paidAt: string | null;
}

export interface DashboardData {
  profile: Profile;
  subscription: Subscription;
  plan: SubscriptionPlan;
  selectedCharity: Charity;
  scores: Score[];
  draw: Draw;
  winners: Winner[];
  payouts: Payout[];
}

export interface AnalyticsSnapshot {
  totalUsers: number;
  activeSubscribers: number;
  monthlyPrizePool: number;
  charityContributions: number;
  pendingVerifications: number;
}
