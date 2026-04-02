"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Charity } from "@/types/domain";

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
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

export function CharityGrid({ charities }: { charities: Charity[] }) {
  return (
    <motion.div 
      className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={containerVariants}
    >
      {charities.map((charity) => (
        <motion.div key={charity.id} variants={itemVariants}>
          <a href={`/charities/${charity.slug}`}>
            <Card className="group h-full rounded-[28px] p-4 transition duration-200 hover:-translate-y-1">
              <div className="relative h-48 overflow-hidden rounded-[22px]">
                <Image
                  src={charity.logoUrl}
                  alt={charity.name}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">{charity.category}</p>
                    <h3 className="mt-2 text-2xl font-semibold">{charity.name}</h3>
                  </div>
                  <ArrowUpRight className="mt-1 h-5 w-5 text-[var(--color-sun)]" />
                </div>
                <p className="text-sm leading-7 text-muted">{charity.description}</p>
              </div>
            </Card>
          </a>
        </motion.div>
      ))}
    </motion.div>
  );
}
