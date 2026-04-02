"use client";

import { motion } from "framer-motion";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { DashboardData } from "@/types/domain";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

export function DashboardContent({ data }: { data: DashboardData }) {
  return (
    <motion.div 
      className="space-y-5"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <motion.div variants={itemVariants}>
          <Card className="rounded-[30px] h-full">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Subscription status</p>
                <h2 className="mt-4 text-3xl font-semibold">{data.plan.name}</h2>
                <p className="mt-3 text-sm text-muted">
                  Renews on {format(new Date(data.subscription.currentPeriodEnd), "dd MMM yyyy")}
                </p>
              </div>
              <Badge tone="success">{data.subscription.status}</Badge>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--color-sea)]">Charity</p>
                <p className="mt-2 text-2xl font-semibold">{data.selectedCharity.name}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--color-sea)]">Contribution</p>
                <p className="mt-2 text-2xl font-semibold">{data.profile.charityPercentage}%</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--color-sea)]">Draw mode</p>
                <p className="mt-2 text-2xl font-semibold capitalize">{data.draw.mode}</p>
              </div>
            </div>
          </Card>
        </motion.div>
        
        <motion.div variants={itemVariants}>
          <Card className="rounded-[30px] h-full">
            <p className="eyebrow">Latest draw</p>
            <h2 className="mt-4 text-3xl font-semibold">Winning score line</h2>
            <div className="mt-6 grid grid-cols-5 gap-2">
              {data.draw.winningScores.map((score, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex h-12 items-center justify-center rounded-2xl bg-white/10 text-lg font-semibold border border-white/5"
                >
                  {score}
                </motion.div>
              ))}
            </div>
            <p className="mt-5 text-sm leading-7 text-muted">{data.draw.notes}</p>
          </Card>
        </motion.div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <motion.div variants={itemVariants}>
          <Card className="rounded-[30px]">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Last 5 scores</h2>
              <a href="/dashboard/scores" className="text-sm text-[var(--color-sun)] hover:underline">
                Manage
              </a>
            </div>
            <div className="mt-5 space-y-3">
              {data.scores.map((score, i) => (
                <motion.div 
                  key={score.id} 
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                  className="flex items-center justify-between rounded-2xl bg-white/6 px-4 py-4 hover:bg-white/10 transition-colors"
                >
                  <div>
                    <p className="text-sm text-muted">{format(new Date(score.scoreDate), "dd MMM yyyy")}</p>
                    <p className="mt-1 text-lg font-semibold">{score.stablefordScore} Stableford</p>
                  </div>
                  <Badge tone={score.stablefordScore >= 34 ? "warning" : "default"}>
                    {score.stablefordScore >= 34 ? "Hot round" : "Tracked"}
                  </Badge>
                </motion.div>
              ))}
              {data.scores.length === 0 && (
                <p className="text-center py-8 text-sm text-muted">No scores logged yet.</p>
              )}
            </div>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="rounded-[30px]">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Winnings</h2>
              <a href="/dashboard/winnings" className="text-sm text-[var(--color-sun)] hover:underline">
                View history
              </a>
            </div>
            <div className="mt-5 space-y-4">
              {data.winners.map((winner, i) => (
                <motion.div 
                  key={winner.id} 
                  initial={{ x: 10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                  className="rounded-2xl bg-white/6 p-4 border border-white/5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.18em] text-[var(--color-sea)]">
                        {winner.tier.replace("_", " ")}
                      </p>
                      <p className="mt-2 text-2xl font-semibold">${(winner.prizeAmount / 100).toFixed(2)}</p>
                    </div>
                    <Badge tone={winner.status === 'approved' ? 'success' : 'warning'}>
                      {winner.status.replace("_", " ")}
                    </Badge>
                  </div>
                </motion.div>
              ))}
              {data.winners.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-center space-y-3 opacity-40">
                  <div className="h-12 w-12 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center">
                    <span className="text-xl">🏆</span>
                  </div>
                  <p className="text-sm">No winnings to show yet. Keep playing!</p>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
