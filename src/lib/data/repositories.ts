import {
  charities as demoCharities,
  currentDraw,
  dashboardData,
  drawEntries,
  payouts as demoPayouts,
  scores as demoScores,
  subscriptionPlans as demoPlans,
  winners as demoWinners,
} from "@/lib/data/demo-data";
import { isDemoMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { countPositionalMatches, generateWinningScores, normalizeScoreSet } from "@/lib/draws/engine";
import type {
  Charity,
  DashboardData,
  Draw,
  DrawMode,
  Payout,
  Profile,
  Score,
  Subscription,
  SubscriptionPlan,
  Winner,
} from "@/types/domain";

function mapCharity(row: Record<string, unknown>): Charity {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ""),
    websiteUrl: String(row.website_url ?? ""),
    logoUrl: String(row.logo_url ?? ""),
    countryCode: String(row.country_code ?? ""),
    category: String(row.category ?? ""),
    isActive: Boolean(row.is_active),
  };
}

function mapPlan(row: Record<string, unknown>): SubscriptionPlan {
  return {
    id: String(row.id),
    code: String(row.code),
    name: String(row.name),
    billingInterval: row.billing_interval as SubscriptionPlan["billingInterval"],
    currency: String(row.currency),
    unitAmount: Number(row.unit_amount),
    stripePriceId: String(row.stripe_price_id),
    countryCode: String(row.country_code ?? ""),
    isActive: Boolean(row.is_active),
  };
}

function mapSubscription(row: Record<string, unknown>): Subscription {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    stripeCustomerId: String(row.stripe_customer_id ?? ""),
    stripeSubscriptionId: String(row.stripe_subscription_id ?? ""),
    planId: String(row.plan_id),
    status: row.status as Subscription["status"],
    currentPeriodStart: String(row.current_period_start ?? ""),
    currentPeriodEnd: String(row.current_period_end ?? ""),
    cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
    canceledAt: row.canceled_at ? String(row.canceled_at) : null,
  };
}

function mapScore(row: Record<string, unknown>): Score {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    scoreDate: String(row.score_date),
    stablefordScore: Number(row.stableford_score),
    createdAt: String(row.created_at),
  };
}

function mapWinner(row: Record<string, unknown>): Winner {
  return {
    id: String(row.id),
    drawId: String(row.draw_id),
    userId: String(row.user_id),
    drawEntryId: String(row.draw_entry_id),
    tier: row.tier as Winner["tier"],
    prizeAmount: Number(row.prize_amount),
    status: row.status as Winner["status"],
    proofStoragePath: row.proof_storage_path ? String(row.proof_storage_path) : null,
    proofUploadedAt: row.proof_uploaded_at ? String(row.proof_uploaded_at) : null,
    rejectionReason: row.rejection_reason ? String(row.rejection_reason) : null,
  };
}

function mapPayout(row: Record<string, unknown>): Payout {
  return {
    id: String(row.id),
    winnerId: String(row.winner_id),
    payoutStatus: row.payout_status as Payout["payoutStatus"],
    amount: Number(row.amount),
    currency: String(row.currency),
    provider: String(row.provider),
    externalReference: row.external_reference ? String(row.external_reference) : null,
    paidAt: row.paid_at ? String(row.paid_at) : null,
  };
}

async function safeServerClient() {
  if (isDemoMode) return null;
  return createSupabaseServerClient();
}

export async function getDashboardData(profile: Profile): Promise<DashboardData> {
  const supabase = await safeServerClient();
  if (!supabase) {
    return { ...dashboardData, profile };
  }

  const [
    { data: subscriptionRow },
    { data: scoreRows },
    { data: charityRow },
    { data: winnerRows },
    { data: payoutRows },
    { data: planRows },
  ] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("scores")
      .select("*")
      .eq("user_id", profile.id)
      .order("score_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("charities").select("*").eq("id", profile.selectedCharityId).maybeSingle(),
    supabase.from("winners").select("*").eq("user_id", profile.id),
    supabase
      .from("payouts")
      .select("*, winners!inner(user_id)")
      .eq("winners.user_id", profile.id),
    supabase.from("subscription_plans").select("*").eq("is_active", true),
  ]);

  const plans = (planRows ?? []).map((row) => mapPlan(row as Record<string, unknown>));
  const subscription = subscriptionRow
    ? mapSubscription(subscriptionRow as Record<string, unknown>)
    : dashboardData.subscription;

  return {
    profile,
    subscription,
    plan: plans.find((entry) => entry.id === subscription.planId) ?? demoPlans[0],
    selectedCharity: charityRow
      ? mapCharity(charityRow as Record<string, unknown>)
      : demoCharities.find((entry) => entry.id === profile.selectedCharityId) ?? demoCharities[0],
    scores: (scoreRows ?? []).map((row) => mapScore(row as Record<string, unknown>)),
    draw: currentDraw,
    winners: (winnerRows ?? []).map((row) => mapWinner(row as Record<string, unknown>)),
    payouts: (payoutRows ?? []).map((row) => mapPayout(row as Record<string, unknown>)),
  };
}

export async function listCharities(query?: string) {
  const normalized = query?.trim().toLowerCase();
  const supabase = await safeServerClient();
  const source = supabase
    ? await supabase.from("charities").select("*").eq("is_active", true).order("name")
    : { data: demoCharities };

  const collection = (source.data ?? demoCharities).map((row) =>
    "website_url" in row ? mapCharity(row as Record<string, unknown>) : (row as Charity),
  );

  if (!normalized) return collection;

  return collection.filter((charity) =>
    [charity.name, charity.category, charity.countryCode].join(" ").toLowerCase().includes(normalized),
  );
}

export async function getCharityBySlug(slug: string): Promise<Charity | null> {
  const supabase = await safeServerClient();
  if (!supabase) return demoCharities.find((charity) => charity.slug === slug) ?? null;

  const { data } = await supabase.from("charities").select("*").eq("slug", slug).maybeSingle();
  return data ? mapCharity(data as Record<string, unknown>) : null;
}

export async function getSubscriptionPlans() {
  const supabase = await safeServerClient();
  if (!supabase) return demoPlans.filter((plan) => plan.isActive);

  const { data } = await supabase.from("subscription_plans").select("*").eq("is_active", true);
  return (data ?? []).map((row) => mapPlan(row as Record<string, unknown>));
}

export async function getRecentScores(profileId: string) {
  const supabase = await safeServerClient();
  if (!supabase) return demoScores.filter((score) => score.userId === profileId).slice(0, 5);

  const { data } = await supabase
    .from("scores")
    .select("*")
    .eq("user_id", profileId)
    .order("score_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(5);

  return (data ?? []).map((row) => mapScore(row as Record<string, unknown>));
}

export async function upsertUserScore(profileId: string, input: Pick<Score, "scoreDate" | "stablefordScore">) {
  const supabase = await safeServerClient();
  if (!supabase) {
    return [
      {
        id: `score-${Math.random().toString(36).slice(2, 8)}`,
        userId: profileId,
        scoreDate: input.scoreDate,
        stablefordScore: input.stablefordScore,
        createdAt: new Date().toISOString(),
      },
      ...demoScores.filter((score) => score.userId === profileId),
    ]
      .sort((a, b) => {
        if (a.scoreDate === b.scoreDate) return b.createdAt.localeCompare(a.createdAt);
        return b.scoreDate.localeCompare(a.scoreDate);
      })
      .slice(0, 5);
  }

  await supabase.from("scores").insert({
    user_id: profileId,
    score_date: input.scoreDate,
    stableford_score: input.stablefordScore,
  });

  const { data } = await supabase
    .from("scores")
    .select("*")
    .eq("user_id", profileId)
    .order("score_date", { ascending: false })
    .order("created_at", { ascending: false });

  const rows = (data ?? []).map((row) => mapScore(row as Record<string, unknown>));
  const overflow = rows.slice(5);

  if (overflow.length) {
    await supabase.from("scores").delete().in(
      "id",
      overflow.map((row) => row.id),
    );
  }

  return rows.slice(0, 5);
}

export async function updateBulkUserScores(
  userId: string,
  scores: { id: string; stablefordScore: number }[]
) {
  const supabase = await safeServerClient();
  if (!supabase) return;

  const updates = scores.map((s) =>
    supabase.from("scores").update({ stableford_score: s.stablefordScore }).eq("id", s.id).eq("user_id", userId),
  );

  await Promise.all(updates);
}

export async function simulateDraw(mode: DrawMode): Promise<Draw & { matchedEntries: number }> {
  const scoreSets = drawEntries.map((entry) => entry.scoreSnapshot);
  const winningScores = generateWinningScores(mode, scoreSets);
  const matchedEntries = drawEntries.filter(
    (entry) => countPositionalMatches(entry.scoreSnapshot, winningScores) >= 3,
  ).length;

  return {
    ...currentDraw,
    mode,
    status: "simulated",
    winningScores,
    matchedEntries,
  };
}

export async function publishDraw(drawId: string, mode: DrawMode) {
  const simulation = await simulateDraw(mode);
  return {
    ...simulation,
    id: drawId,
    status: "published" as const,
    publishedAt: new Date().toISOString(),
  };
}

export async function listWinners(): Promise<Winner[]> {
  const supabase = await safeServerClient();
  if (!supabase) return demoWinners;

  const { data } = await supabase.from("winners").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((row) => mapWinner(row as Record<string, unknown>));
}

export async function listPayouts(): Promise<Payout[]> {
  const supabase = await safeServerClient();
  if (!supabase) return demoPayouts;

  const { data } = await supabase.from("payouts").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((row) => mapPayout(row as Record<string, unknown>));
}

export async function getAdminDrawSnapshot() {
  return {
    draw: currentDraw,
    entries: drawEntries.map((entry) => ({
      ...entry,
      normalizedScoreSet: normalizeScoreSet(demoScores.filter((score) => score.userId === entry.userId)),
    })),
  };
}

export async function upsertSubscription(input: {
  userId: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  planId: string;
  status: Subscription["status"];
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  canceledAt?: string;
}) {
  const supabase = await safeServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("subscriptions")
    .upsert(
      {
        user_id: input.userId,
        stripe_customer_id: input.stripeCustomerId,
        stripe_subscription_id: input.stripeSubscriptionId,
        plan_id: input.planId,
        status: input.status,
        current_period_start: input.currentPeriodStart,
        current_period_end: input.currentPeriodEnd,
        cancel_at_period_end: input.cancelAtPeriodEnd ?? false,
        canceled_at: input.canceledAt,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id, stripe_customer_id" },
    )
    .select()
    .single();

  if (error) throw error;
  return mapSubscription(data as Record<string, unknown>);
}

export async function getSubscriptionByStripeCustomerId(stripeCustomerId: string) {
  const supabase = await safeServerClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("stripe_customer_id", stripeCustomerId)
    .maybeSingle();

  return data ? mapSubscription(data as Record<string, unknown>) : null;
}

export async function findPlanByStripePriceId(stripePriceId: string) {
  const supabase = await safeServerClient();
  if (!supabase) return demoPlans.find((plan) => plan.stripePriceId === stripePriceId) ?? null;

  const { data } = await supabase
    .from("subscription_plans")
    .select("*")
    .eq("stripe_price_id", stripePriceId)
    .maybeSingle();

  return data ? mapPlan(data as Record<string, unknown>) : null;
}

export async function updateUserProfile(profileId: string, input: Partial<Profile>) {
  const supabase = await safeServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("profiles")
    .update({
      selected_charity_id: input.selectedCharityId,
      charity_percentage: input.charityPercentage,
      updated_at: new Date().toISOString(),
    })
    .eq("id", profileId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getAdminUsers() {
  const supabase = await safeServerClient();
  if (!supabase) return [dashboardData.profile];

  const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((row) => ({
    id: String(row.id),
    email: String(row.email ?? ""),
    fullName: String(row.full_name ?? ""),
    role: row.role as Profile["role"],
    countryCode: String(row.country_code ?? ""),
    preferredCurrency: String(row.preferred_currency ?? "USD"),
    selectedCharityId: String(row.selected_charity_id ?? ""),
    charityPercentage: Number(row.charity_percentage ?? 10),
    marketingOptIn: Boolean(row.marketing_opt_in),
  }));
}
