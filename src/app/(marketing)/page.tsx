import { HandHeart, ShieldCheck, Trophy } from "lucide-react";
import Image from "next/image";
import { CharityGrid } from "@/components/marketing/charity-grid";
import { HeroSection } from "@/components/marketing/hero-section";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { listCharities } from "@/lib/data/repositories";

export default async function HomePage() {
  const featuredCharities = await listCharities();

  return (
    <main className="space-y-12 pt-6">
      <HeroSection />
      <section className="page-shell grid gap-5 md:grid-cols-3">
        {[
          {
            icon: HandHeart,
            title: "Charity first",
            body: "Every member chooses their charity at signup and can increase their contribution any time.",
          },
          {
            icon: Trophy,
            title: "Transparent draws",
            body: "Monthly draws track exact score-set matching, winner verification, and rollover logic for the jackpot tier.",
          },
          {
            icon: ShieldCheck,
            title: "Subscription confidence",
            body: "Stripe-managed billing, secure API routes, and role-based control keep member access and admin operations clean.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="rounded-[28px]">
              <Icon className="h-6 w-6 text-[var(--color-sun)]" />
              <h2 className="mt-5 text-2xl font-semibold">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted">{item.body}</p>
            </Card>
          );
        })}
      </section>
      <section className="page-shell space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Spotlight</p>
            <h2 className="mt-2 text-4xl font-semibold text-sun">Featured Charity of the Month</h2>
          </div>
          <Button href={`/charities/${featuredCharities[0]?.slug}`} variant="secondary" className="rounded-full border-sun/20 text-sun hover:bg-sun/10">
            Learn about their mission
          </Button>
        </div>
        <Card className="relative overflow-hidden rounded-[40px] p-0 border-white/10 bg-white/2">
          <div className="grid lg:grid-cols-2">
            <div className="relative h-[300px] lg:h-auto">
              <Image 
                src={featuredCharities[0]?.logoUrl || ""} 
                alt={featuredCharities[0]?.name || ""} 
                fill 
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-ink/40" />
            </div>
            <div className="p-10 space-y-6 flex flex-col justify-center">
              <Badge className="w-fit bg-sun/20 text-sun border-sun/30">{featuredCharities[0]?.category}</Badge>
              <h3 className="text-4xl font-bold">{featuredCharities[0]?.name}</h3>
              <p className="text-lg text-muted leading-relaxed max-w-lg">
                {featuredCharities[0]?.description}
              </p>
              <div className="pt-4 flex gap-4">
                <Button href="/pricing" className="bg-sun text-ink font-bold px-8">Subscribe & Support</Button>
                <Button href={`/donate?charityId=${featuredCharities[0]?.id}`} variant="secondary" className="px-8">Direct Donation</Button>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section className="page-shell space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Charity directory</p>
            <h2 className="mt-2 text-4xl font-semibold">Cause-led choices, not generic donations.</h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-muted">
            Browse active charities by category, market, and mission. Each profile is ready for signup
            selection and dashboard switching.
          </p>
        </div>
        <CharityGrid charities={featuredCharities.slice(1, 4)} />
      </section>
    </main>
  );
}
