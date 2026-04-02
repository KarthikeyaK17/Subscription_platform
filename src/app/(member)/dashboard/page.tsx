import { MemberShell } from "@/components/dashboard/member-shell";
import { getCurrentProfile } from "@/lib/auth/session";
import { getDashboardData } from "@/lib/data/repositories";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const data = await getDashboardData(profile);

  return (
    <MemberShell
      title={`Welcome back, ${data.profile.fullName.split(" ")[0]}`}
      description="Monitor your subscription, draw eligibility, chosen charity, recent scores, and winnings in one place."
    >
      <DashboardContent data={data} />
    </MemberShell>
  );
}
