"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { scoreSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface ScoreFormProps {
  defaultDate?: string;
}

export function ScoreForm({ defaultDate = new Date().toISOString().split("T")[0] }: ScoreFormProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(scoreSchema),
    defaultValues: {
      stablefordScore: 32,
      scoreDate: defaultDate,
    },
  });

  const onSubmit = async (data: any) => {
    setIsPending(true);
    setError(null);

    try {
      const response = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to save score");
      }

      reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
      {error && (
        <div className="rounded-2xl bg-destructive/15 p-4 text-sm text-destructive">
          {error}
        </div>
      )}
      
      <div className="space-y-2">
        <label htmlFor="stablefordScore" className="block text-sm font-medium text-muted">
          Stableford score (1-45)
        </label>
        <div className="relative">
          <input
            id="stablefordScore"
            type="number"
            min={1}
            max={45}
            {...register("stablefordScore")}
            className="w-full rounded-2xl border border-white/12 bg-white/8 px-4 py-3 outline-none transition-all focus:border-sun/40 focus:ring-1 focus:ring-sun/40"
          />
          {errors.stablefordScore && (
            <p className="mt-1 text-xs text-destructive">{errors.stablefordScore.message as string}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="scoreDate" className="block text-sm font-medium text-muted">
          Round date
        </label>
        <input
          id="scoreDate"
          type="date"
          {...register("scoreDate")}
          className="w-full rounded-2xl border border-white/12 bg-white/8 px-4 py-3 outline-none transition-all focus:border-sun/40 focus:ring-1 focus:ring-sun/40 [color-scheme:dark]"
        />
        {errors.scoreDate && (
          <p className="mt-1 text-xs text-destructive">{errors.scoreDate.message as string}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-sun px-6 py-4 text-base font-bold text-ink hover:scale-[1.025] hover:bg-sun/90 active:scale-95 disabled:opacity-50 transition-all shadow-[0_8px_30px_rgb(255,191,0,0.15)]"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving score...
          </>
        ) : (
          "Save score"
        )}
      </Button>
      
      <p className="text-center text-xs text-muted/60">
        New rounds replace your oldest score automatically.
      </p>
    </form>
  );
}
