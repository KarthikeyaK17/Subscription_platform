import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { getAdminDrawSnapshot } from "@/lib/data/repositories";

export default async function AdminDrawDetailPage() {
  const snapshot = await getAdminDrawSnapshot();

  return (
    <AdminShell title="Draw detail" description="Inspect normalized score snapshots and match counts before publication.">
      <Card className="rounded-[30px]">
        <div className="space-y-4">
          {snapshot.entries.map((entry) => (
            <div key={entry.id} className="rounded-2xl bg-white/6 p-4">
              <p className="text-sm text-muted">Entry {entry.id}</p>
              <p className="mt-2 text-xl font-semibold">{entry.normalizedScoreSet.join(" / ")}</p>
            </div>
          ))}
        </div>
      </Card>
    </AdminShell>
  );
}
