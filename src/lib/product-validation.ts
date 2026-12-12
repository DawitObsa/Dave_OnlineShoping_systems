import { z } from "zod";

const imageSchema = z.object({ url: z.string().url(), alt: z.string().trim().min(1).max(160) });
const variantSchema = z.object({ sku: z.string().trim().min(1).max(80), name: z.string().trim().min(1).max(100), priceEtb: z.number().nonnegative(), stock: z.number().int().nonnegative(), options: z.record(z.string(), z.string()).default({}), imageUrl: z.string().url().optional() });

export const productInputSchema = z.object({
  name: z.string().trim().min(2).max(160), category: z.string().trim().min(2).max(80), subcategory: z.string().trim().max(80).optional(), brand: z.string().trim().max(80).optional(), condition: z.enum(["new", "used", "refurbished"]), description: z.string().trim().min(20).max(10000), sku: z.string().trim().min(2).max(80), images: z.array(imageSchema).min(1).max(12), priceEtb: z.number().positive(), originalPriceEtb: z.number().positive().optional(), variants: z.array(variantSchema).max(50).default([]), deliveryAvailable: z.boolean(), pickupAvailable: z.boolean(), processingDays: z.number().int().min(0).max(90), returnPolicy: z.string().trim().max(2000).optional(), quantity: z.number().int().nonnegative(), lowStockThreshold: z.number().int().nonnegative().max(100000), status: z.enum(["draft", "pending_review"]).default("draft") }).refine((input) => !input.originalPriceEtb || input.originalPriceEtb >= input.priceEtb, { path: ["originalPriceEtb"], message: "Original price must be greater than or equal to selling price" }).refine((input) => input.variants.length === 0 || input.variants.every((variant) => variant.priceEtb > 0), { path: ["variants"], message: "Every variant needs a positive price" });

export type ProductInput = z.infer<typeof productInputSchema>;
