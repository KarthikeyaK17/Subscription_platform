import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ProofUpload } from "@/components/dashboard/proof-upload";
import { MemberShell } from "@/components/dashboard/member-shell";
import { getCurrentProfile } from "@/lib/auth/session";
import { getDashboardData } from "@/lib/data/repositories";

export default async function WinningsPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const data = await getDashboardData(profile);

  return (
    <MemberShell
      title="Winnings and verification"
      description="Track draw outcomes, upload proof, and monitor payout status from the same workflow."
    >
      <div className="grid gap-5">
        {data.winners.map((winner) => {
          const payout = data.payouts.find((entry) => entry.winnerId === winner.id);
          return (
            <Card key={winner.id} className="rounded-[30px]">
              <div className="grid gap-5 lg:grid-cols-[1fr_240px]">
                <div>
                  <p className="eyebrow">{winner.tier.replace("_", " ")}</p>
                  <h2 className="mt-3 text-3xl font-semibold">${(winner.prizeAmount / 100).toFixed(2)}</h2>
                  <p className="mt-4 text-sm leading-7 text-muted">
                    Upload a scorecard or result image for admin verification. Approved winners can then move
                    from pending to paid within the payout workflow.
                  </p>
                </div>
                <div className="space-y-3 rounded-[24px] bg-white/6 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted">Proof</span>
                    <Badge tone="warning">{winner.status.replace("_", " ")}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted">Payout</span>
                    <Badge>{payout?.payoutStatus ?? "pending"}</Badge>
                  </div>
                  {winner.status === "pending" && (
                    <ProofUpload winnerId={winner.id} />
                  )}
                  {(winner.status === "proof_submitted" || winner.status === "approved") && (
                    <div className="flex items-center justify-center gap-2 rounded-2xl bg-white/6 py-3 text-xs font-medium text-muted">
                      Proof recorded
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </MemberShell>
  );
}
