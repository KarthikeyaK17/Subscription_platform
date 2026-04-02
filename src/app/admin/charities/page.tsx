import { AdminShell } from "@/components/admin/admin-shell";
import { CharityManager } from "@/components/admin/charity-manager";
import { listCharities } from "@/lib/data/repositories";

export default async function AdminCharitiesPage() {
  const collection = await listCharities();

  return (
    <AdminShell title="Charity management" description="Search, edit, and curate the active charity directory.">
      <CharityManager charities={collection} />
    </AdminShell>
  );
}
