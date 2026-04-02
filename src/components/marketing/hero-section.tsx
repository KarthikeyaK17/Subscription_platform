"use client";

import { motion } from "framer-motion";
import { ArrowRight, Heart, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const stats = [
  { label: "Monthly prize pool", value: "$3.8k+" },
  { label: "Average charity share", value: "18%" },
  { label: "Verified winners", value: "92%" },
];

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function HeroSection() {
  return (
    <section className="page-shell hero-grid relative overflow-hidden rounded-[40px] px-5 pb-14 pt-16 sm:px-8">
      <motion.div 
        className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="space-y-8">
          <motion.div className="space-y-5" variants={itemVariants}>
            <p className="eyebrow inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-sun animate-pulse" />
              Golf with impact
            </p>
            <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
              Play for a prize draw. <span className="text-sun">Give every round a reason.</span>
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted">
              Members subscribe monthly or yearly, log their last five Stableford scores, and
              direct a meaningful share of every payment to a charity they care about.
            </p>
          </motion.div>
          
          <motion.div className="flex flex-col gap-4 sm:flex-row" variants={itemVariants}>
            <Button href="/pricing" className="px-7 group">
              Start your subscription
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button href="/charities" variant="secondary">
              Explore charities
            </Button>
            <Button href="/donate" variant="ghost" className="text-sun hover:bg-sun/10">
              One-off donation
            </Button>
          </motion.div>

          <motion.div className="grid gap-4 sm:grid-cols-3" variants={itemVariants}>
            {stats.map((stat) => (
              <Card key={stat.label} className="rounded-[24px] p-5 hover:border-sun/20 transition-colors group">
                <p className="text-3xl font-semibold group-hover:text-sun transition-colors">{stat.value}</p>
                <p className="mt-2 text-sm text-muted">{stat.label}</p>
              </Card>
            ))}
          </motion.div>
        </div>

        <motion.div variants={itemVariants} className="h-full">
          <Card className="relative h-full overflow-hidden rounded-[32px] p-7 border-white/10 bg-white/4 backdrop-blur-md">
            <div className="absolute -right-8 top-0 h-48 w-48 rounded-full bg-sun/10 blur-3xl animate-pulse" />
            <div className="space-y-6 relative z-10">
              <div className="flex items-center justify-between">
                <span className="eyebrow">This month's jackpot</span>
                <Sparkles className="h-5 w-5 text-sea" />
              </div>
              <div className="rounded-[24px] border border-white/10 bg-ink/40 p-5 shadow-inner">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-sea font-bold">
                      Match 5 Winners
                    </p>
                    <p className="mt-2 text-4xl font-semibold text-white">$1,531.15</p>
                  </div>
                  <Trophy className="h-10 w-10 text-sun drop-shadow-[0_0_15px_rgba(255,184,79,0.3)]" />
                </div>
                <div className="mt-5 grid grid-cols-5 gap-2">
                  {[35, 31, 34, 28, 33].map((value, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      className="flex h-12 items-center justify-center rounded-2xl bg-white/10 text-lg font-semibold border border-white/5"
                    >
                      {value}
                    </motion.div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                {[
                  "Choose monthly or yearly billing in test-mode Stripe Checkout.",
                  "Keep exactly five recent scores, auto-trimmed after every entry.",
                  "Upload proof if you win, then track payout progress from your dashboard.",
                ].map((item, i) => (
                  <motion.div 
                    key={i} 
                    className="flex gap-4 text-sm text-muted leading-relaxed"
                    variants={itemVariants}
                  >
                    <div className="mt-1 h-5 w-5 rounded-full bg-sun/10 flex items-center justify-center flex-shrink-0">
                      <Heart className="h-3 w-3 text-sun" />
                    </div>
                    <p>{item}</p>
                  </motion.div>
                ))}
              </div>
              
              <div className="pt-4 mt-6 border-t border-white/5">
                <p className="text-[10px] uppercase tracking-widest text-muted/60 text-center font-medium">
                  Verified by Fairway Audit Engine
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </section>
  );
}
