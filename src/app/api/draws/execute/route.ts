import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { buildDrawFinancials, generateWinningScores, countPositionalMatches, scoreTier } from "@/lib/draws/engine";
import { currentDraw } from "@/lib/data/demo-data"; // Fallback/Reference

export async function POST(request: Request) {
  const admin = await requireAdmin();
  const body = await request.json();
  const { drawId, mode, dryRun = true } = body;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase client not available" }, { status: 500 });
  }

  // 1. Fetch active subscriptions and entries
  const { data: subscriptions } = await supabase
    .from("subscriptions")
    .select("*, profiles!inner(charity_percentage), subscription_plans!inner(unit_amount)")
    .eq("status", "active");

  const { data: entries } = await supabase
    .from("draw_entries")
    .select("*")
    .eq("draw_id", drawId);

  if (!entries?.length) {
    return NextResponse.json({ error: "No entries found for this draw" }, { status: 400 });
  }

  // 2. Calculate financials
  const mappedSubs = (subscriptions ?? []).map((sub: any) => ({
    ...sub,
    charityPercentage: sub.profiles.charity_percentage,
    planPrice: sub.subscription_plans.unit_amount,
  }));

  // Fetch previous draw for rollover (simplified)
  const rolloverCents = 0; // In a real app, query previous match_5 unclaimed pool

  const financials = buildDrawFinancials(mappedSubs, rolloverCents);

  // 3. Generate winning scores
  const scoreSets = entries.map((e) => e.score_snapshot);
  const winningScores = generateWinningScores(mode, scoreSets);

  // 4. Match entries
  const results = entries.map((entry) => {
    const matchedCount = countPositionalMatches(entry.score_snapshot, winningScores);
    const tier = scoreTier(matchedCount);
    return { ...entry, matchedCount, tier };
  });

  const winners = results.filter((r) => r.tier !== null);

  if (dryRun) {
    return NextResponse.json({
      winningScores,
      financials,
      totalEntries: entries.length,
      potentialWinners: winners.length,
      winnersByTier: {
        match_5: winners.filter((w) => w.tier === "match_5").length,
        match_4: winners.filter((w) => w.tier === "match_4").length,
        match_3: winners.filter((w) => w.tier === "match_3").length,
      },
    });
  }

  // 5. Commit Draw Results
  const winnersCount = {
    match_5: winners.filter((w) => w.tier === "match_5").length,
    match_4: winners.filter((w) => w.tier === "match_4").length,
    match_3: winners.filter((w) => w.tier === "match_3").length,
  };

  const prizes = {
    match_5: winnersCount.match_5 > 0 ? Math.floor(financials.prizePools.match5 / winnersCount.match_5) : 0,
    match_4: winnersCount.match_4 > 0 ? Math.floor(financials.prizePools.match4 / winnersCount.match_4) : 0,
    match_3: winnersCount.match_3 > 0 ? Math.floor(financials.prizePools.match3 / winnersCount.match_3) : 0,
  };

  // Update Draw
  const { error: drawError } = await supabase
    .from("draws")
    .update({
      status: "published",
      winning_scores: winningScores,
      active_user_count: subscriptions?.length ?? 0,
      gross_subscription_pool: financials.grossSubscriptionPool,
      charity_total: financials.charityTotal,
      prize_pool_total: financials.prizePools.total,
      prize_pool_match_5: financials.prizePools.match5,
      prize_pool_match_4: financials.prizePools.match4,
      prize_pool_match_3: financials.prizePools.match3,
      published_at: new Date().toISOString(),
      executed_at: new Date().toISOString(),
    })
    .eq("id", drawId);

  if (drawError) throw drawError;

  // Create Winner Records
  if (winners.length > 0) {
    const winnerRecords = winners.map((w) => ({
      draw_id: drawId,
      user_id: w.user_id,
      draw_entry_id: w.id,
      tier: w.tier,
      prize_amount: prizes[w.tier as keyof typeof prizes],
      status: "pending_proof",
    }));

    const { error: winnersError } = await supabase.from("winners").insert(winnerRecords);
    if (winnersError) throw winnersError;

    // Trigger Notifications (Async)
    const { sendEmail } = await import("@/lib/email/service");
    const { data: userEmails } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .in("id", winners.map(w => w.user_id));

    if (userEmails) {
      const emailPromises = winners.map(winner => {
        const user = userEmails.find(u => u.id === winner.user_id);
        if (!user || !user.email) return null;

        return sendEmail({
          to: user.email,
          subject: "You've Won! Fairway for Good Draw Result",
          html: `
            <div style="font-family: sans-serif; color: #111;">
              <h1>Congratulations ${user.full_name}!</h1>
              <p>You matched <strong>${winner.matchedCount}</strong> scores in this month's draw.</p>
              <p>Your prize: <strong>$${(prizes[winner.tier as keyof typeof prizes] / 100).toFixed(2)}</strong></p>
              <p>To claim your prize, please log in to your dashboard and upload proof of your scores.</p>
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display: inline-block; padding: 12px 24px; background: #FFB84F; color: #000; text-decoration: none; border-radius: 99px; font-weight: bold;">Claim Prize</a>
            </div>
          `
        });
      }).filter(Boolean);

      // We don't await these to avoid blocking the API response, but in a real app we might use a queue
      Promise.all(emailPromises).catch(err => console.error("Email notification batch failed:", err));
    }

    // General Notification (Draw Results)
    const { data: allParticipants } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .in("id", entries.map(e => e.user_id));

    if (allParticipants) {
      const generalEmails = allParticipants.map(user => {
        if (!user.email) return null;
        const isLuckyWinner = winners.some(w => w.user_id === user.id);
        if (isLuckyWinner) return null; // Already sent winner email

        return sendEmail({
          to: user.email,
          subject: "Draw Results Published!",
          html: `
            <div style="font-family: sans-serif; color: #111;">
              <h1>Draw Results are Out!</h1>
              <p>The latest Golf Charity Subscription draw has been finalized.</p>
              <p>Visit your dashboard to see if you matched any scores this month.</p>
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display: inline-block; padding: 12px 24px; background: #000; color: #fff; text-decoration: none; border-radius: 99px;">View Dashboard</a>
            </div>
          `
        });
      }).filter(Boolean);
      Promise.all(generalEmails).catch(err => console.error("General email batch failed:", err));
    }
  }

  return NextResponse.json({
    message: "Draw published successfully",
    winningScores,
    winnersCount: winners.length,
  });
}
