import { NextResponse } from "next/server";
import { connectDatabase } from "@/server/db";
import { hashPassword, normalizeEmail, setSessionCookie } from "@/server/auth";
import { UserModel } from "@/server/models";
import { registerSchema } from "@/lib/auth-validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const parsed = registerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  try {
    await connectDatabase();
    const email = normalizeEmail(parsed.data.email);
    const exists = await UserModel.exists({ $or: [{ email }, { phone: parsed.data.phone }] });
    if (exists) return NextResponse.json({ error: "ACCOUNT_EXISTS", message: "An account with that email or phone already exists." }, { status: 409 });
    const user = await UserModel.create({ email, phone: parsed.data.phone, name: parsed.data.name, passwordHash: await hashPassword(parsed.data.password), termsAcceptedAt: new Date(), privacyConsentAt: new Date(), roles: ["customer"] });
    await setSessionCookie(String(user._id), user.roles);
    return NextResponse.json({ user: { id: String(user._id), name: user.name, email: user.email, roles: user.roles } }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED", message: "Account registration is unavailable until MongoDB is configured." }, { status: 503 });
    console.error("registration failed", error);
    return NextResponse.json({ error: "REGISTRATION_FAILED", message: "Registration could not be completed." }, { status: 500 });
  }
}
