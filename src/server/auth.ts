import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { promisify } from "node:util";
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";

const scrypt = promisify(scryptCallback);
const sessionCookie = "balina_session";

function secretKey() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must be configured with at least 32 characters");
  return new TextEncoder().encode(value);
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt, 64) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = await scrypt(password, salt, 64) as Buffer;
  const expected = Buffer.from(hash, "hex");
  return expected.length === derived.length && timingSafeEqual(expected, derived);
}

export async function createSession(userId: string, roles: string[]) {
  return new SignJWT({ roles }).setProtectedHeader({ alg: "HS256" }).setSubject(userId).setIssuedAt().setExpirationTime("7d").sign(secretKey());
}

export async function setSessionCookie(userId: string, roles: string[]) {
  const token = await createSession(userId, roles);
  (await cookies()).set(sessionCookie, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}

export async function clearSessionCookie() {
  (await cookies()).set(sessionCookie, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

export async function readSession() {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (!payload.sub || !Array.isArray(payload.roles)) return null;
    return { userId: payload.sub, roles: payload.roles.filter((role): role is string => typeof role === "string") };
  } catch {
    return null;
  }
}

export async function requireSession(requiredRole?: string) {
  const session = await readSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  if (requiredRole && !session.roles.includes(requiredRole)) throw new Error("FORBIDDEN");
  return session;
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}
