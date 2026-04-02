import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { MemberShell } from "@/components/dashboard/member-shell";
import { getCurrentProfile } from "@/lib/auth/session";
import { getRecentScores } from "@/lib/data/repositories";
import { ScoreForm } from "@/components/dashboard/score-form";

export default async function ScoresPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const recentScores = await getRecentScores(profile.id);

  return (
    <MemberShell
      title="Score tracker"
      description="Scores are stored in reverse chronological order and capped at the latest five rounds."
    >
      <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <Card className="rounded-[30px] p-8 border-white/5 bg-white/2">
          <h2 className="text-2xl font-semibold">Add a score</h2>
          <ScoreForm defaultDate={format(new Date(), "yyyy-MM-dd")} />
        </Card>
        <Card className="rounded-[30px]">
          <h2 className="text-2xl font-semibold">Recent rounds</h2>
          <div className="mt-6 space-y-3">
            {recentScores.map((score, index) => (
              <div key={score.id} className="flex items-center justify-between rounded-2xl bg-white/6 px-4 py-4">
                <div>
                  <p className="text-sm text-muted">{format(new Date(score.scoreDate), "dd MMM yyyy")}</p>
                  <p className="mt-1 text-xl font-semibold">{score.stablefordScore} points</p>
                </div>
                <span className="text-sm text-muted">#{index + 1}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </MemberShell>
  );
}
