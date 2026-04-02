import { listCharities } from "@/lib/data/repositories";
import { DonateForm } from "@/components/marketing/donate-form";

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ charityId?: string }>;
}) {
  const charities = await listCharities();
  const { charityId } = await searchParams;

  return (
    <main className="page-shell py-12">
      <DonateForm charities={charities} initialCharityId={charityId} />
    </main>
  );
}
