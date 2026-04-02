"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { charitySelectionSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Check } from "lucide-react";
import type { Charity, Profile } from "@/types/domain";
import Image from "next/image";
import { clsx } from "clsx";

interface CharitySettingsProps {
  profile: Profile;
  charities: Charity[];
}

export function CharitySettings({ profile, charities }: CharitySettingsProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(charitySelectionSchema),
    defaultValues: {
      selectedCharityId: profile.selectedCharityId || charities[0]?.id || "",
      charityPercentage: profile.charityPercentage || 10,
    },
  });

  const selectedCharityId = watch("selectedCharityId");
  const charityPercentage = watch("charityPercentage");

  const onSubmit = async (data: any) => {
    setIsPending(true);
    setError(null);

    try {
      const response = await fetch("/api/charities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to update charity settings");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <Card className="rounded-[30px] p-8 border-white/5 bg-white/2">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-white">Contribution Percentage</h2>
            <p className="text-sm text-muted">
              Choose how much of your subscription goes directly to your selected charity.
              Minimum is 10%.
            </p>
            <div className="pt-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl font-bold text-sun">{charityPercentage}%</span>
                <span className="text-sm text-muted">Impact Level: {charityPercentage >= 50 ? "Hero" : "Supporter"}</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                {...register("charityPercentage")}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-sun"
              />
              <div className="flex justify-between mt-2 text-xs text-muted/50">
                <span>10% (Min)</span>
                <span>50%</span>
                <span>100% (Max)</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center space-y-4 rounded-3xl bg-sun/5 p-6 border border-sun/10">
            <h3 className="text-lg font-semibold text-sun">Your Monthly Impact</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Subscription</span>
                <span className="text-white">$19.00</span>
              </div>
              <div className="flex justify-between text-sm py-2 border-y border-white/5">
                <span className="text-muted">To Charity</span>
                <span className="text-sun font-bold">+${(19 * (charityPercentage / 100)).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">To Prize Pool</span>
                <span className="text-white">${(19 * (1 - charityPercentage / 100)).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold text-white">Select Your Charity</h2>
          <p className="text-sm text-muted">Click a charity to select it as your active recipient.</p>
        </div>

        {error && (
          <div className="rounded-2xl bg-destructive/15 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {charities.map((charity) => (
            <div
              key={charity.id}
              onClick={() => setValue("selectedCharityId", charity.id)}
              className={clsx(
                "group cursor-pointer relative h-full rounded-[28px] border p-4 transition-all duration-300",
                selectedCharityId === charity.id 
                  ? "bg-sun/10 border-sun ring-1 ring-sun shadow-[0_0_30px_rgba(255,191,0,0.1)]" 
                  : "bg-white/2 border-white/5 hover:bg-white/5 hover:border-white/10"
              )}
            >
              <div className="relative h-40 overflow-hidden rounded-[22px]">
                <Image
                  src={charity.logoUrl}
                  alt={charity.name}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                {selectedCharityId === charity.id && (
                  <div className="absolute top-3 right-3 rounded-full bg-sun p-1.5 shadow-lg">
                    <Check className="h-4 w-4 text-ink font-bold" />
                  </div>
                )}
              </div>
              <div className="mt-4 space-y-2">
                <p className="eyebrow text-sun/80">{charity.category}</p>
                <h3 className="text-xl font-semibold text-white">{charity.name}</h3>
                <p className="text-sm line-clamp-2 text-muted/80">{charity.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="sticky bottom-8 flex justify-center">
        <Button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-sun px-12 py-6 text-lg font-bold text-ink hover:scale-[1.05] hover:bg-sun/90 active:scale-95 disabled:opacity-50 transition-all shadow-[0_15px_40px_rgba(255,191,0,0.25)]"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Saving Settings...
            </>
          ) : (
            "Confirm Charity Selection"
          )}
        </Button>
      </div>
    </form>
  );
}
 Broadway;
