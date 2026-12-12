import { z } from "zod";

export const sellerApplicationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  storeName: z.string().trim().min(2).max(100),
  description: z.string().trim().min(20).max(2000),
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
