import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { getAnalyticsSnapshot } from "@/lib/analytics/dashboard";

export default async function AdminPage() {
  const stats = await getAnalyticsSnapshot();

  return (
    <AdminShell
      title="Admin overview"
      description="Watch the draw engine, charity totals, and verification workload from a single operations hub."
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total users", value: stats.totalUsers },
          { label: "Active subscribers", value: stats.activeSubscribers },
          { label: "Prize pool", value: `$${(stats.monthlyPrizePool / 100).toFixed(2)}` },
          { label: "Pending verifications", value: stats.pendingVerifications },
        ].map((item) => (
          <Card key={item.label} className="rounded-[30px]">
            <p className="text-sm text-muted">{item.label}</p>
            <p className="mt-3 text-4xl font-semibold">{item.value}</p>
          </Card>
        ))}
      </div>
    </AdminShell>
  );
}
