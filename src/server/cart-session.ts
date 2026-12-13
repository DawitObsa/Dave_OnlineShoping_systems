import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const guestCookie = "balina_guest_cart";

export async function getGuestCartToken() {
  const jar = await cookies();
  const current = jar.get(guestCookie)?.value;
  if (current) return current;
  const token = randomBytes(32).toString("hex");
  jar.set(guestCookie, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 30, path: "/" });
  return token;
}

export function hashGuestCartToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
