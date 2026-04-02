import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MemberShell } from "@/components/dashboard/member-shell";
import { getCurrentProfile } from "@/lib/auth/session";
import { getDashboardData } from "@/lib/data/repositories";

export default async function SubscriptionPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const data = await getDashboardData(profile);

  return (
    <MemberShell
      title="Subscription management"
      description="Monitor renewal timing, billing cadence, and access state before moving into the Stripe billing portal."
    >
      <Card className="rounded-[30px]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <p className="eyebrow">Current plan</p>
            <h2 className="text-4xl font-semibold">{data.plan.name}</h2>
            <p className="text-muted">
              Renewal date: {format(new Date(data.subscription.currentPeriodEnd), "dd MMM yyyy")}
            </p>
          </div>
          <Badge tone="success">{data.subscription.status}</Badge>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button>Open billing portal</Button>
          <Button variant="secondary">Change plan</Button>
        </div>
      </Card>
    </MemberShell>
  );
}
