import { NextResponse } from "next/server";
import { productInputSchema } from "@/lib/product-validation";
import { requireSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { InventoryModel, ProductModel, StoreModel } from "@/server/models";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession("seller");
    const { id } = await context.params;
    const parsed = productInputSchema.partial().safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
    await connectDatabase();
    const store = await StoreModel.findOne({ ownerId: session.userId, status: "approved" }).select("_id").lean();
    if (!store) return NextResponse.json({ error: "STORE_NOT_APPROVED" }, { status: 403 });
    const product = await ProductModel.findOne({ _id: id, storeId: store._id });
    if (!product) return NextResponse.json({ error: "PRODUCT_NOT_FOUND" }, { status: 404 });
    if (["published", "pending_review"].includes(product.status) && parsed.data.status === undefined) return NextResponse.json({ error: "EDIT_REQUIRES_RESUBMISSION" }, { status: 409 });
    Object.assign(product, parsed.data);
    if (parsed.data.status === "pending_review") product.rejectionReason = undefined;
    await product.save();
    if (parsed.data.quantity !== undefined) await InventoryModel.updateOne({ productId: product._id }, { $set: { quantity: parsed.data.quantity }, $inc: { version: 1 } });
    return NextResponse.json({ product: { id: String(product._id), status: product.status } });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
    console.error("seller product update failed", error); return NextResponse.json({ error: "SELLER_PRODUCT_UPDATE_FAILED" }, { status: 500 });
  }
}
