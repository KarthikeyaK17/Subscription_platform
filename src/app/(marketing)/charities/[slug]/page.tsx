import Image from "next/image";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCharityBySlug } from "@/lib/data/repositories";

export default async function CharityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const charity = await getCharityBySlug(slug);

  if (!charity) notFound();

  return (
    <main className="page-shell space-y-8 pt-10">
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="overflow-hidden rounded-[32px] p-0">
          <div className="relative h-[360px]">
            <Image src={charity.logoUrl} alt={charity.name} fill className="object-cover" />
          </div>
        </Card>
        <Card className="rounded-[32px] p-8">
          <p className="eyebrow">{charity.category}</p>
          <h1 className="mt-4 text-5xl font-semibold">{charity.name}</h1>
          <p className="mt-5 text-lg leading-8 text-muted">{charity.description}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--color-sea)]">Region</p>
              <p className="mt-2 text-2xl font-semibold">{charity.countryCode}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--color-sea)]">Status</p>
              <p className="mt-2 text-2xl font-semibold">{charity.isActive ? "Active" : "Paused"}</p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/auth/signup">Subscribe with this charity</Button>
            <Button href={charity.websiteUrl} variant="secondary">
              Visit charity site
            </Button>
          </div>
        </Card>
      </div>
    </main>
  );
}
