import { z } from "zod";

export const sellerApplicationSchema = z.object({
  ownerName: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().regex(/^\+2519[0-9]{8}$/),
  storeName: z.string().trim().min(2).max(100),
  description: z.string().trim().min(20).max(2000),
  category: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(300),
  region: z.string().trim().min(2).max(100),
  acceptSellerTerms: z.literal(true),
});

export const checkoutSchema = z.object({
  email: z.string().trim().email(),
  name: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(100),
  fulfillmentMethod: z.enum(["delivery", "pickup"]),
  paymentMethod: z.enum(["chapa", "telebirr", "bank_transfer", "cash_on_delivery"]),
});

export type SellerApplicationInput = z.infer<typeof sellerApplicationSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const stylePostSchema = z.object({
  body: z.string().trim().min(1).max(2000),
  visibility: z.enum(["public", "followers", "private"]),
  productIds: z.array(z.string().min(1)).max(10),
  consentToPublishMedia: z.boolean(),
});

export const shoppingRoomSchema = z.object({
  name: z.string().trim().min(2).max(100),
  visibility: z.enum(["private", "link"]),
  budgetEtb: z.number().int().positive().optional(),
});

export const budgetPlanSchema = z.object({
  name: z.string().trim().min(2).max(100),
  purpose: z.string().trim().min(2).max(200),
  budgetEtb: z.number().positive().finite(),
  productIds: z.array(z.string().min(1)).max(100),
  visibility: z.enum(["private", "link"]),
});

