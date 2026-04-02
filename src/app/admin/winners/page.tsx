import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { listPayouts, listWinners } from "@/lib/data/repositories";
import { WinnerReview } from "@/components/admin/winner-review";

export default async function AdminWinnersPage() {
  const [winnerRows, payoutRows] = await Promise.all([listWinners(), listPayouts()]);

  return (
    <AdminShell title="Winner verification" description="Approve proof uploads, reject invalid claims, and move payouts to paid.">
      <div className="grid gap-5">
        {winnerRows.map((winner) => {
          const payout = payoutRows.find((entry) => entry.winnerId === winner.id);
          return (
            <WinnerReview key={winner.id} winner={winner} payout={payout} />
          );
        })}
      </div>
    </AdminShell>
  );
}
