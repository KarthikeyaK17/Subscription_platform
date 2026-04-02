import { CharityGrid } from "@/components/marketing/charity-grid";
import { SearchInput } from "@/components/ui/search-input";
import { listCharities } from "@/lib/data/repositories";

export default async function CharitiesPage({
  searchParams,
}: {
  searchParams?: Promise<{ query?: string }>;
}) {
  const resolvedParams = (await searchParams) ?? {};
  const collection = await listCharities(resolvedParams.query);

  return (
    <main className="page-shell space-y-8 pt-10">
      <div className="space-y-4">
        <p className="eyebrow">Charities</p>
        <h1 className="text-5xl font-semibold">Explore vetted charities by cause and market.</h1>
        <p className="max-w-3xl text-lg leading-8 text-muted">
          Users choose a charity at signup and can update that choice later in the dashboard while keeping
          a minimum 10% contribution.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <SearchInput placeholder="Search by name, category or country..." />
          <div className="flex items-center gap-2 text-sm text-sun/80 bg-sun/5 px-4 py-2 rounded-full border border-sun/10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sun opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-sun"></span>
            </span>
            {collection.length} Charities found
          </div>
        </div>
      </div>
      <CharityGrid charities={collection} />
    </main>
  );
}
