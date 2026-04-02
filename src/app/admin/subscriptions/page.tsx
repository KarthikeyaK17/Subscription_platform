import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { dashboardData } from "@/lib/data/demo-data";

export default function AdminSubscriptionsPage() {
  return (
    <AdminShell title="Subscription management" description="Inspect states, renewal dates, and self-serve billing posture.">
      <Card className="rounded-[30px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted">Member</p>
            <h2 className="mt-2 text-3xl font-semibold">{dashboardData.profile.fullName}</h2>
          </div>
          <Badge tone="success">{dashboardData.subscription.status}</Badge>
        </div>
        <p className="mt-4 text-sm leading-7 text-muted">
          Stripe subscription sync is owned by the webhook route and normalized into the public subscriptions table.
        </p>
      </Card>
    </AdminShell>
  );
}
