import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { InventoryModel, InventoryMovementModel, ProductModel, StoreModel } from "@/server/models";

export const runtime = "nodejs";
const adjustmentSchema = z.object({ quantityDelta: z.number().int().refine((value) => value !== 0), reason: z.string().trim().min(3).max(300) });

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession("seller"); const { id } = await context.params; await connectDatabase();
    const store = await StoreModel.findOne({ ownerId: session.userId, status: "approved" }).select("_id").lean();
    if (!store) return NextResponse.json({ error: "STORE_NOT_APPROVED" }, { status: 403 });
    const product = await ProductModel.findOne({ _id: id, storeId: store._id }).select("_id").lean();
    if (!product) return NextResponse.json({ error: "PRODUCT_NOT_FOUND" }, { status: 404 });
    const [inventory, movements] = await Promise.all([InventoryModel.findOne({ productId: id }).lean(), InventoryMovementModel.find({ productId: id, storeId: store._id }).sort({ createdAt: -1 }).limit(100).lean()]);
    return NextResponse.json({ inventory, movements });
  } catch (error) { return handleError(error, "SELLER_INVENTORY_READ_FAILED"); }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession("seller"); const { id } = await context.params; const parsed = adjustmentSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
    await connectDatabase();
    const store = await StoreModel.findOne({ ownerId: session.userId, status: "approved" }).select("_id").lean();
    if (!store) return NextResponse.json({ error: "STORE_NOT_APPROVED" }, { status: 403 });
    const product = await ProductModel.findOne({ _id: id, storeId: store._id }).select("_id").lean();
    if (!product) return NextResponse.json({ error: "PRODUCT_NOT_FOUND" }, { status: 404 });
    const inventory = await InventoryModel.findOneAndUpdate({ productId: id, quantity: { $gte: parsed.data.quantityDelta < 0 ? Math.abs(parsed.data.quantityDelta) : 0 } }, { $inc: { quantity: parsed.data.quantityDelta, version: 1 } }, { new: true }).lean();
    if (!inventory) return NextResponse.json({ error: "INSUFFICIENT_STOCK" }, { status: 409 });
    const movement = await InventoryMovementModel.create({ productId: id, storeId: store._id, type: "adjustment", quantityDelta: parsed.data.quantityDelta, reason: parsed.data.reason, actorId: session.userId });
    return NextResponse.json({ inventory, movement });
  } catch (error) { return handleError(error, "SELLER_INVENTORY_UPDATE_FAILED"); }
}

function handleError(error: unknown, fallback: string) {
  if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
  console.error(fallback, error); return NextResponse.json({ error: fallback }, { status: 500 });
}
