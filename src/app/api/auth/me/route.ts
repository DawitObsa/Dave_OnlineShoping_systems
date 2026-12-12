import { NextResponse } from "next/server";
import { readSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { UserModel } from "@/server/models";

export const runtime = "nodejs";

export async function GET() {
  const session = await readSession();
  if (!session) return NextResponse.json({ user: null });
  try {
    await connectDatabase();
    const user = await UserModel.findById(session.userId).select("name email phone roles status").lean();
    if (!user || user.status !== "active") return NextResponse.json({ user: null });
    return NextResponse.json({ user: { id: String(user._id), name: user.name, email: user.email, phone: user.phone, roles: user.roles } });
  } catch {
    return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
  }
}
