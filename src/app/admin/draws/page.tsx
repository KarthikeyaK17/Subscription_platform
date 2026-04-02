import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getAdminDrawSnapshot } from "@/lib/data/repositories";
import { DrawController } from "@/components/admin/draw-controller";

export default async function AdminDrawsPage() {
  const snapshot = await getAdminDrawSnapshot();

  return (
    <AdminShell
      title="Draw management"
      description="Simulate random or algorithmic winning sets, inspect matched entries, and publish results."
    >
      <DrawController draw={snapshot.draw} />
    </AdminShell>
  );
}
