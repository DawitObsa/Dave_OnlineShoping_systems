import { NextResponse } from "next/server";
import { sellerApplicationSchema } from "@/lib/validation";
import { requireSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { SellerApplicationModel, UserModel } from "@/server/models";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await requireSession().catch((error: Error) => error);
  if (session instanceof Error) return NextResponse.json({ error: session.message }, { status: session.message === "UNAUTHENTICATED" ? 401 : 403 });
  const parsed = sellerApplicationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  try {
    await connectDatabase();
    const user = await UserModel.findById(session.userId).lean();
    if (!user) return NextResponse.json({ error: "USER_NOT_FOUND" }, { status: 404 });
    const existing = await SellerApplicationModel.findOne({ applicantId: session.userId }).lean();
    if (existing && ["submitted", "under_review", "approved"].includes(existing.status)) return NextResponse.json({ error: "APPLICATION_EXISTS", status: existing.status }, { status: 409 });
    const application = await SellerApplicationModel.findOneAndUpdate({ applicantId: session.userId }, { ...parsed.data, applicantId: session.userId, email: user.email, status: "submitted", submittedAt: new Date() }, { upsert: true, new: true, runValidators: true });
    return NextResponse.json({ application: { id: String(application._id), status: application.status } }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
    console.error("seller application failed", error);
    return NextResponse.json({ error: "SELLER_APPLICATION_FAILED" }, { status: 500 });
  }
}
