import { z } from "zod";

export const scoreSchema = z.object({
  stablefordScore: z.coerce.number().int().min(1).max(45),
  scoreDate: z.string().min(1),
});

export const charitySelectionSchema = z.object({
  selectedCharityId: z.string().min(1),
  charityPercentage: z.coerce.number().min(10).max(100),
});

export const checkoutSchema = z.object({
  planId: z.string().min(1),
});

export const drawPublishSchema = z.object({
  drawId: z.string().min(1),
  mode: z.enum(["random", "algorithmic"]).default("algorithmic"),
});

export const payoutSchema = z.object({
  payoutStatus: z.enum(["pending", "processing", "paid", "failed"]),
  externalReference: z.string().optional(),
});
