import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const admin = await requireAdmin();
  const body = await request.json();
  const { winnerId, status, rejectionReason } = body;

  if (!winnerId || !status) {
    return NextResponse.json({ error: "Missing winnerId or status" }, { status: 400 });
  }

  const supabase = createSupabaseServerClient();

  // 1. Update winner status
  const { error: winnerError } = await (await supabase)
    .from("winners")
    .update({
      status,
      rejection_reason: rejectionReason,
      admin_reviewed_by: admin.id,
      admin_reviewed_at: new Date().toISOString(),
    })
    .eq("id", winnerId);

  if (winnerError) {
    return NextResponse.json({ error: winnerError.message }, { status: 500 });
  }

  // 2. If approved, create/update payout
  if (status === "approved") {
    const { data: winner } = await (await supabase)
      .from("winners")
      .select("*")
      .eq("id", winnerId)
      .single();

    if (winner) {
      const { error: payoutError } = await (await supabase)
        .from("payouts")
        .upsert({
          winner_id: winnerId,
          amount: winner.prize_amount,
          currency: "USD", // Should come from plan/profile ideally
          payout_status: "pending",
          provider: "manual",
          updated_at: new Date().toISOString(),
        }, { onConflict: "winner_id" });

      if (payoutError) {
        return NextResponse.json({ error: payoutError.message }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ success: true });
}
 Broadway;
