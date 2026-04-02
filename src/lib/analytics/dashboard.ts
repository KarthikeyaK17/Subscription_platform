import { createSupabaseServerClient } from "@/lib/supabase/server";
import { analyticsSnapshot, currentDraw, payouts, winners } from "@/lib/data/demo-data";
import { isDemoMode } from "@/lib/env";

export async function getAnalyticsSnapshot() {
  if (isDemoMode) {
    return {
      ...analyticsSnapshot,
      latestDrawId: currentDraw.id,
      paidOut: payouts.filter((payout) => payout.payoutStatus === "paid").length,
      recentWinners: winners.length,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ...analyticsSnapshot, latestDrawId: "demo" };

  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { data: drawData },
    { data: winnerData },
    { data: payoutData },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("subscriptions").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("draws").select("*").order("draw_month", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("winners").select("*", { count: "exact", head: true }).eq("status", "proof_submitted"),
    supabase.from("payouts").select("amount").eq("payout_status", "paid"),
  ]);

  const totalPaidOut = (payoutData ?? []).reduce((sum, p) => sum + p.amount, 0);

  return {
    totalUsers: totalUsers ?? 0,
    activeSubscribers: activeSubscribers ?? 0,
    monthlyPrizePool: drawData?.prize_pool_total ?? 0,
    charityContributions: drawData?.charity_total ?? 0,
    pendingVerifications: winnerData ?? 0,
    latestDrawId: drawData?.id ?? "N/A",
    paidOut: totalPaidOut,
    recentWinners: 0, 
  };
}
