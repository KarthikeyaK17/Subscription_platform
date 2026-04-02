"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Play, CheckCircle2, TrendingUp, Info } from "lucide-react";
import type { Draw } from "@/types/domain";
import { clsx } from "clsx";

interface DrawControllerProps {
  draw: Draw;
}

export function DrawController({ draw }: DrawControllerProps) {
  const router = useRouter();
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const runSimulation = async (mode: "random" | "algorithmic") => {
    setIsSimulating(true);
    setError(null);

    try {
      const response = await fetch("/api/draws/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drawId: draw.id, mode, dryRun: true }),
      });

      if (!response.ok) throw new Error("Simulation failed");
      const data = await response.json();
      setSimulationResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSimulating(false);
    }
  };

  const publishResults = async () => {
    if (!simulationResult) return;
    setIsSimulating(true);

    try {
      const response = await fetch("/api/draws/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drawId: draw.id, mode: "algorithmic", dryRun: false }),
      });

      if (!response.ok) throw new Error("Publish failed");
      router.refresh();
      setSimulationResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="rounded-[30px] p-8 border-white/5 bg-white/2">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="eyebrow text-sun/80">Active Draw Period</p>
            <h2 className="mt-3 text-4xl font-bold text-white">
              {new Date(draw.drawMonth).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
          </div>
          <Badge className={clsx(
            "px-4 py-1 text-sm rounded-full",
            draw.status === 'published' ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-sun/20 text-sun border-sun/30"
          )}>
            {draw.status.toUpperCase()}
          </Badge>
        </div>

        {!simulationResult ? (
          <div className="mt-8 space-y-6">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex gap-4 items-start text-sm text-muted">
                <Info className="mt-1 h-4 w-4 text-sun" />
                <p>
                  No results have been published for this period. You can run simulations to see how the prize money 
                  would be distributed based on current subscriber counts and their rolling scores.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <Button
                onClick={() => runSimulation("random")}
                disabled={isSimulating}
                className="rounded-full bg-white/10 px-6 py-6 font-semibold hover:bg-white/15"
              >
                {isSimulating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
                Simulate Random Draw
              </Button>
              <Button
                onClick={() => runSimulation("algorithmic")}
                disabled={isSimulating}
                className="rounded-full bg-sun px-6 py-6 font-bold text-ink hover:bg-sun/90 shadow-[0_10px_30px_rgba(255,191,0,0.2)]"
              >
                {isSimulating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <TrendingUp className="mr-2 h-4 w-4" />}
                Run Algorithmic Prediction
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div className="p-6 rounded-2xl bg-sun/10 border border-sun/20">
                <p className="text-sm text-sun/80">Winning Numbers</p>
                <div className="mt-4 flex gap-2">
                  {simulationResult.winningScores.map((score: number, i: number) => (
                    <div key={i} className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-sun font-bold border border-sun/30">
                      {score}
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-sm text-muted">Net Prize Pool</p>
                <h3 className="mt-2 text-2xl font-bold">${(simulationResult.financials.prizePools.total / 100).toFixed(2)}</h3>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-sm text-muted">Jackpot (5-Match)</p>
                <h3 className="mt-2 text-2xl font-bold text-green-400">${(simulationResult.financials.prizePools.match5 / 100).toFixed(2)}</h3>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-sm text-muted">Total Potential Winners</p>
                <h3 className="mt-2 text-2xl font-bold">{simulationResult.potentialWinners}</h3>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={publishResults}
                disabled={isSimulating}
                className="flex-1 rounded-full bg-green-500 py-6 font-bold text-ink hover:bg-green-400"
              >
                {isSimulating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                Confirm and Publish Results
              </Button>
              <Button
                variant="outline"
                onClick={() => setSimulationResult(null)}
                disabled={isSimulating}
                className="rounded-full px-8 border-white/10 hover:bg-white/5"
              >
                Discard
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-2xl bg-destructive/15 p-4 text-sm text-destructive">
            {error}
          </div>
        )}
      </Card>
      
      {/* Simulation Breakdown/Stats could go here */}
    </div>
  );
}
 Broadway;
