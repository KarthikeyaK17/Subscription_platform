import { CalendarClock, HeartHandshake, LayoutDashboard, Trophy, Wallet } from "lucide-react";
import { LogoutButton } from "@/components/forms/logout-button";
import { SiteHeader } from "@/components/marketing/site-header";

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/scores", label: "Scores", icon: CalendarClock },
  { href: "/dashboard/charity", label: "Charity", icon: HeartHandshake },
  { href: "/dashboard/winnings", label: "Winnings", icon: Trophy },
  { href: "/dashboard/subscription", label: "Subscription", icon: Wallet },
];

export function MemberShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="pb-16">
      <SiteHeader />
      <main className="page-shell mt-8 grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="glass-panel h-fit rounded-[28px] p-4">
          <p className="px-3 pb-4 pt-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-sea)]">
            Member area
          </p>
          <nav className="space-y-1">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm text-[var(--color-paper)]/82 transition hover:bg-white/10 hover:text-[var(--color-paper)]"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </a>
              );
            })}
          </nav>
        </aside>
        <section className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-3">
              <p className="eyebrow">Member dashboard</p>
              <h1 className="text-4xl font-semibold">{title}</h1>
              <p className="max-w-3xl text-muted">{description}</p>
            </div>
            <LogoutButton />
          </div>
          {children}
        </section>
      </main>
    </div>
  );
}
