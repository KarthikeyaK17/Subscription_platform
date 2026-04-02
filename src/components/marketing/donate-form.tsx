"use client";

import { useState } from "react";
import { Heart, Loader2, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Charity } from "@/types/domain";

interface DonateFormProps {
  charities: Charity[];
  initialCharityId?: string;
}

export function DonateForm({ charities, initialCharityId }: DonateFormProps) {
  const [selectedCharityId, setSelectedCharityId] = useState<string>(initialCharityId || charities[0]?.id || "");
  const [amount, setAmount] = useState<string>("25");
  const [isPending, setIsPending] = useState(false);

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);

    const charity = charities.find(c => c.id === selectedCharityId);
    if (!charity) return;

    try {
      const response = await fetch("/api/stripe/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountCents: parseFloat(amount) * 100,
          charityId: selectedCharityId,
          charityName: charity.name,
        }),
      });

      const { url, error } = await response.json();
      if (error) throw new Error(error);
      if (url) window.location.href = url;
    } catch (err) {
      console.error(err);
      alert("Failed to initiate donation. Please try again.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_400px]">
      <div className="space-y-8">
        <div>
          <p className="eyebrow">Direct Giving</p>
          <h1 className="mt-2 text-5xl font-bold text-sun">Support a cause you care about.</h1>
          <p className="mt-4 text-lg text-muted max-w-2xl leading-relaxed">
            Every dollar donated here goes directly to the selected charity. 
            No fees, no catch—just pure impact.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {charities.map((charity) => (
            <button
              key={charity.id}
              onClick={() => setSelectedCharityId(charity.id)}
              type="button"
              className={`relative overflow-hidden rounded-[24px] border p-4 text-left transition-all ${
                selectedCharityId === charity.id
                  ? "border-sun bg-sun/5 shadow-[0_0_20px_rgba(255,184,79,0.1)]"
                  : "border-white/10 bg-white/2 hover:border-white/20"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 overflow-hidden rounded-full border border-white/10">
                  <img src={charity.logoUrl} alt="" className="h-full w-full object-cover" />
                </div>
                <div>
                  <h3 className="font-semibold">{charity.name}</h3>
                  <p className="text-[10px] uppercase tracking-wider text-muted/60">{charity.category}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <Card className="h-fit rounded-[32px] border-sun/20 bg-sun/5 p-8 shadow-2xl backdrop-blur-sm">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sun">
              <Heart className="h-5 w-5 fill-current" />
              <span className="text-sm font-bold uppercase tracking-widest">Donation</span>
            </div>
            <Sparkles className="h-5 w-5 text-sun/40" />
          </div>

          <form onSubmit={handleDonate} className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="amount" className="text-xs uppercase tracking-widest text-muted/60">Amount (USD)</Label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-white/50">$</span>
                <Input
                  id="amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-16 rounded-[20px] bg-ink/60 pl-10 text-3xl font-bold border-white/10 focus:border-sun/50"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {["10", "25", "50", "100"].map((val) => (
                  <Button
                    key={val}
                    type="button"
                    variant={amount === val ? "primary" : "secondary"}
                    onClick={() => setAmount(val)}
                    className="rounded-2xl py-6 font-bold"
                  >
                    ${val}
                  </Button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              disabled={isPending || !amount || parseFloat(amount) <= 0}
              className="w-full rounded-[24px] py-10 text-lg font-bold group"
            >
              {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                <>
                  Complete Donation
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-xs text-muted leading-relaxed">
            Redirecting to Stripe Test Mode. All donations are simulated and no real funds will be charged.
          </p>
        </div>
      </Card>
    </div>
  );
}
