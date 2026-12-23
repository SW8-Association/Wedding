import { z } from "zod";
import { GIFT_METHODS } from "@/db/schema";

export const rsvpSchema = z.object({
  editReceipt: z.string().min(1).max(128).optional(),
  token: z.string().max(40).optional().nullable(),
  responderName: z.string().trim().min(1).max(120),
  attendance: z.enum(["attending", "declined", "maybe"]),
  partySize: z.coerce.number().int().min(0).max(20),
  sessionChoice: z.enum(["morning", "evening", "both"]),
  dietaryNote: z.string().trim().max(500).optional().nullable(),
});

export const wishSchema = z.object({
  token: z.string().max(40).optional().nullable(),
  authorName: z.string().trim().min(1).max(80),
  message: z.string().trim().min(1).max(500),
});

const usd = z.coerce.number().min(0).max(1_000_000);
const khr = z.coerce.number().int().min(0).max(4_000_000_000);

export const giftSchema = z
  .object({
    guestId: z.string().uuid().optional().nullable(),
    giverName: z.string().trim().min(1).max(120),
    amountUsd: usd,
    amountKhr: khr,
    method: z.enum(GIFT_METHODS),
    note: z.string().trim().max(300).optional().nullable(),
  })
  .refine((g) => g.amountUsd > 0 || g.amountKhr > 0, { message: "Enter a USD or KHR amount", path: ["amountUsd"] });

/** Guest self-reported gift ("Notify couple") — host reconciles in the ledger. */
export const publicGiftSchema = z
  .object({
    token: z.string().max(40).optional().nullable(),
    giverName: z.string().trim().min(1).max(120),
    currency: z.enum(["USD", "KHR"]),
    amount: z.coerce.number().positive().max(4_000_000_000),
    method: z.enum(GIFT_METHODS),
    note: z.string().trim().max(300).optional().nullable(),
  })
  .refine(g => g.currency === "KHR" ? Number.isInteger(g.amount)
    : g.amount <= 1_000_000 && Number(g.amount.toFixed(2)) === g.amount, { path: ["amount"], message: "Invalid amount" });

export const checkinSchema = z.object({
  code: z.string().trim().min(1).max(200),
});
