import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { getAnalyticsSnapshot } from "@/lib/analytics/dashboard";

export default async function AnalyticsPage() {
  const stats = await getAnalyticsSnapshot();

  return (
    <AdminShell title="Analytics" description="Track operational health across users, subscriptions, pool math, and verifications.">
      <div className="grid gap-5 md:grid-cols-2">
        <Card className="rounded-[30px]">
          <p className="text-sm text-muted">Charity contributions</p>
          <p className="mt-3 text-5xl font-semibold">${(stats.charityContributions / 100).toFixed(2)}</p>
        </Card>
        <Card className="rounded-[30px]">
          <p className="text-sm text-muted">Recent winners</p>
          <p className="mt-3 text-5xl font-semibold">{stats.recentWinners}</p>
        </Card>
      </div>
    </AdminShell>
  );
}
