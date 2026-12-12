import { NextResponse } from "next/server";
import { connectDatabase } from "@/server/db";
import { normalizeEmail, setSessionCookie, verifyPassword } from "@/server/auth";
import { UserModel } from "@/server/models";
import { loginSchema } from "@/lib/auth-validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR" }, { status: 400 });
  try {
    await connectDatabase();
    const user = await UserModel.findOne({ email: normalizeEmail(parsed.data.email) }).select("+passwordHash");
    if (!user || !user.passwordHash || user.status !== "active" || !(await verifyPassword(parsed.data.password, user.passwordHash))) return NextResponse.json({ error: "INVALID_CREDENTIALS", message: "Email or password is incorrect." }, { status: 401 });
    await setSessionCookie(String(user._id), user.roles);
    return NextResponse.json({ user: { id: String(user._id), name: user.name, email: user.email, roles: user.roles } });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED", message: "Login is unavailable until MongoDB is configured." }, { status: 503 });
    console.error("login failed", error);
    return NextResponse.json({ error: "LOGIN_FAILED", message: "Login could not be completed." }, { status: 500 });
  }
}
