import Link from "next/link";
import { HeartHandshake, Trophy, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/pricing", label: "Pricing" },
  { href: "/charities", label: "Charities" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/admin", label: "Admin" },
];

export function SiteHeader() {
  return (
    <header className="page-shell sticky top-3 z-20 pt-4">
      <div className="glass-panel flex items-center justify-between rounded-full px-5 py-3">
        <Link href="/" className="flex items-center gap-3 font-semibold">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-sun)] text-[var(--color-ink)]">
            <HeartHandshake className="h-5 w-5" />
          </span>
          <span>Fairway for Good</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-[var(--color-paper)]/78 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-[var(--color-paper)]">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Button href="/auth/login" variant="ghost" className="hidden md:inline-flex">
            <UserCircle2 className="mr-2 h-4 w-4" />
            Sign in
          </Button>
          <Button href="/pricing">
            <Trophy className="mr-2 h-4 w-4" />
            Subscribe
          </Button>
        </div>
      </div>
    </header>
  );
}
