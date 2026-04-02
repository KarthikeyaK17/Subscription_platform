"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/button";
import type { Charity } from "@/types/domain";

export function SignupForm({ charities }: { charities: Charity[] }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [charityPercentage, setCharityPercentage] = useState(18);
  const [selectedCharityId, setSelectedCharityId] = useState(charities[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const supabase = createClient();
      if (!supabase) {
        router.push("/pricing");
        return;
      }

      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          fullName,
          selectedCharityId,
          charityPercentage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Signup failed");
      }

      setMessage("Account created. Check your email if confirmation is enabled, then sign in.");
      router.push("/auth/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="mt-8 grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
      <label className="block text-sm">
        <span className="mb-2 block text-muted">Full name</span>
        <input
          className="w-full rounded-2xl border border-white/12 bg-white/8 px-4 py-3"
          type="text"
          placeholder="Avery Morgan"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          required
        />
      </label>
      <label className="block text-sm">
        <span className="mb-2 block text-muted">Email</span>
        <input
          className="w-full rounded-2xl border border-white/12 bg-white/8 px-4 py-3"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>
      <label className="block text-sm">
        <span className="mb-2 block text-muted">Password</span>
        <input
          className="w-full rounded-2xl border border-white/12 bg-white/8 px-4 py-3"
          type="password"
          placeholder="Minimum 8 characters"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
        />
      </label>
      <label className="block text-sm">
        <span className="mb-2 block text-muted">Charity contribution %</span>
        <input
          className="w-full rounded-2xl border border-white/12 bg-white/8 px-4 py-3"
          type="number"
          min={10}
          max={100}
          value={charityPercentage}
          onChange={(event) => setCharityPercentage(Number(event.target.value))}
          required
        />
      </label>
      <label className="block text-sm md:col-span-2">
        <span className="mb-2 block text-muted">Select charity</span>
        <select
          className="w-full rounded-2xl border border-white/12 bg-[var(--color-ink)] px-4 py-3"
          value={selectedCharityId}
          onChange={(event) => setSelectedCharityId(event.target.value)}
          required
        >
          {charities.map((charity) => (
            <option key={charity.id} value={charity.id}>
              {charity.name}
            </option>
          ))}
        </select>
      </label>
      {error ? <p className="text-sm text-rose-300 md:col-span-2">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-300 md:col-span-2">{message}</p> : null}
      <div className="md:col-span-2">
        <Button className="w-full justify-center" type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </div>
    </form>
  );
}
