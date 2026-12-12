import { z } from "zod";

const password = z.string().min(8).max(128).regex(/[A-Z]/, "Password must include an uppercase letter").regex(/[a-z]/, "Password must include a lowercase letter").regex(/[0-9]/, "Password must include a number");

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().regex(/^\+2519[0-9]{8}$/, "Use an Ethiopian mobile number such as +2519XXXXXXXX"),
  password,
  confirmPassword: z.string(),
  acceptTerms: z.literal(true),
  acceptPrivacy: z.literal(true),
}).refine((input) => input.password === input.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

export const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(128) });
