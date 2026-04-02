import { Card } from "@/components/ui/card";
import { MemberShell } from "@/components/dashboard/member-shell";
import { getCurrentProfile } from "@/lib/auth/session";
import { getDashboardData, listCharities } from "@/lib/data/repositories";
import { CharitySettings } from "@/components/dashboard/charity-settings";

export default async function CharityPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const [data, allCharities] = await Promise.all([getDashboardData(profile), listCharities()]);

  return (
    <MemberShell
      title="Charity settings"
      description="Keep a minimum 10% contribution and switch your active charity whenever your priorities change."
    >
      <CharitySettings profile={data.profile} charities={allCharities} />
    </MemberShell>
  );
}
