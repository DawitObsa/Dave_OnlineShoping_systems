import { NextResponse } from "next/server";
import { productInputSchema } from "@/lib/product-validation";
import { requireSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { AuditLogModel, InventoryModel, InventoryMovementModel, ProductModel, StoreModel } from "@/server/models";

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
    if (parsed.data.quantity !== undefined) {
      const inventory = await InventoryModel.findOne({ productId: product._id }).lean();
      const previousQuantity = inventory?.quantity ?? 0;
      await InventoryModel.updateOne({ productId: product._id }, { $set: { quantity: parsed.data.quantity }, $inc: { version: 1 } });
      if (parsed.data.quantity !== previousQuantity) await InventoryMovementModel.create({ productId: product._id, storeId: store._id, type: "adjustment", quantityDelta: parsed.data.quantity - previousQuantity, reason: "Product edit stock adjustment", actorId: session.userId });
    }
    return NextResponse.json({ product: { id: String(product._id), status: product.status } });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
    console.error("seller product update failed", error); return NextResponse.json({ error: "SELLER_PRODUCT_UPDATE_FAILED" }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession("seller");
    const { id } = await context.params;
    const action = new URL(request.url).searchParams.get("action") ?? "archive";
    if (action !== "archive") return NextResponse.json({ error: "UNSUPPORTED_PRODUCT_ACTION" }, { status: 400 });
    await connectDatabase();
    const store = await StoreModel.findOne({ ownerId: session.userId, status: "approved" }).select("_id").lean();
    if (!store) return NextResponse.json({ error: "STORE_NOT_APPROVED" }, { status: 403 });
    const product = await ProductModel.findOneAndUpdate({ _id: id, storeId: store._id }, { $set: { status: "archived" } }, { new: true }).select("_id status").lean();
    if (!product) return NextResponse.json({ error: "PRODUCT_NOT_FOUND" }, { status: 404 });
    await AuditLogModel.create({ actorId: session.userId, action: "seller.product.archived", resourceType: "Product", resourceId: String(product._id) });
    return NextResponse.json({ product: { id: String(product._id), status: product.status } });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
    console.error("seller product archive failed", error); return NextResponse.json({ error: "SELLER_PRODUCT_ARCHIVE_FAILED" }, { status: 500 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession("seller");
    const { id } = await context.params;
    await connectDatabase();
    const store = await StoreModel.findOne({ ownerId: session.userId, status: "approved" }).select("_id").lean();
    if (!store) return NextResponse.json({ error: "STORE_NOT_APPROVED" }, { status: 403 });
    const source = await ProductModel.findOne({ _id: id, storeId: store._id }).lean();
    if (!source) return NextResponse.json({ error: "PRODUCT_NOT_FOUND" }, { status: 404 });
    const duplicate = await ProductModel.create({ ...source, _id: undefined, id: undefined, name: `${source.name} (Copy)`, slug: `${source.slug}-copy-${Date.now()}`, sku: `${source.sku}-COPY-${Date.now()}`, status: "draft", publishedAt: undefined, rejectionReason: undefined, createdAt: undefined, updatedAt: undefined });
    const inventory = await InventoryModel.findOne({ productId: source._id }).lean();
    await InventoryModel.create({ productId: duplicate._id, quantity: inventory?.quantity ?? 0, reserved: 0, version: 0 });
    await AuditLogModel.create({ actorId: session.userId, action: "seller.product.duplicated", resourceType: "Product", resourceId: String(duplicate._id), metadata: { sourceProductId: String(source._id) } });
    return NextResponse.json({ product: { id: String(duplicate._id), status: duplicate.status } }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
    console.error("seller product duplicate failed", error); return NextResponse.json({ error: "SELLER_PRODUCT_DUPLICATE_FAILED" }, { status: 500 });
  }
}
