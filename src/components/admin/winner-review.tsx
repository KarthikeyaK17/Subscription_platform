"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Eye, CheckCircle, XCircle } from "lucide-react";
import type { Winner, Payout } from "@/types/domain";
import { clsx } from "clsx";

interface WinnerReviewProps {
  winner: Winner;
  payout?: Payout;
}

export function WinnerReview({ winner, payout }: WinnerReviewProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reviewWinner = async (status: "approved" | "rejected") => {
    setIsPending(true);
    setError(null);

    const rejectionReason = status === "rejected" ? window.prompt("Reason for rejection:") : null;
    if (status === "rejected" && !rejectionReason) {
      setIsPending(false);
      return;
    }

    try {
      const response = await fetch("/api/winners/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ winnerId: winner.id, status, rejectionReason }),
      });

      if (!response.ok) throw new Error("Review submission failed");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Card className="rounded-[30px] p-6 border-white/5 bg-white/2 hover:bg-white/4 transition-colors">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <p className="eyebrow text-sun/80">{winner.tier.replace("_", " ")} Winner</p>
            <Badge className={clsx(
              "px-3 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider",
              winner.status === 'approved' ? "bg-green-500/20 text-green-400 border-green-500/30" : 
              winner.status === 'rejected' ? "bg-red-500/20 text-red-400 border-red-500/30" : 
              "bg-sun/20 text-sun border-sun/30"
            )}>
              {winner.status.replace("_", " ")}
            </Badge>
          </div>
          <h2 className="mt-2 text-3xl font-bold text-white">
            ${(winner.prizeAmount / 100).toFixed(2)}
          </h2>
          <div className="mt-4 flex gap-4 text-sm text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sun/40" />
              Draw ID: {winner.drawId.slice(0, 8)}...
            </span>
            {winner.proofUploadedAt && (
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sun/40" />
                Proof Uploaded: {new Date(winner.proofUploadedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {winner.proofStoragePath && (
            <Button
              variant="secondary"
              onClick={() => window.open(`/api/winners/proof?path=${winner.proofStoragePath}`, "_blank")}
              className="rounded-full px-6 border-white/10 hover:bg-white/10"
            >
              <Eye className="mr-2 h-4 w-4" />
              View Proof
            </Button>
          )}
          
          {winner.status === "proof_submitted" && (
            <>
              <Button
                onClick={() => reviewWinner("approved")}
                disabled={isPending}
                className="rounded-full bg-green-500 px-6 font-bold text-ink hover:bg-green-400"
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                Approve
              </Button>
              <Button
                onClick={() => reviewWinner("rejected")}
                disabled={isPending}
                className="rounded-full bg-red-500/10 px-6 font-bold text-red-400 border border-red-500/20 hover:bg-red-500/20"
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
                Reject
              </Button>
            </>
          )}

          {winner.status === "approved" && (
            <div className="px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-white flex items-center gap-2">
              <span className={clsx(
                "h-2 w-2 rounded-full animate-pulse",
                payout?.payoutStatus === 'paid' ? "bg-green-500" : "bg-sun"
              )} />
              Payout: {payout?.payoutStatus?.toUpperCase() ?? "PENDING"}
            </div>
          )}
        </div>
      </div>
      
      {error && (
        <p className="mt-4 rounded-xl bg-destructive/15 p-3 text-sm text-destructive">{error}</p>
      )}
    </Card>
  );
}
