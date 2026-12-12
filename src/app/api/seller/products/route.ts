import { NextResponse } from "next/server";
import { productInputSchema } from "@/lib/product-validation";
import { requireSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { CategoryModel, InventoryModel, InventoryMovementModel, ProductModel, StoreModel } from "@/server/models";

export const runtime = "nodejs";

function slugify(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function errorResponse(error: unknown) { if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 }); if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 }); if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 }); if (error instanceof Error && error.message.includes("Database configuration is invalid")) return NextResponse.json({ error: "DATABASE_CONFIGURATION_INVALID" }, { status: 503 }); console.error("seller products failed", error); return NextResponse.json({ error: "SELLER_PRODUCTS_FAILED" }, { status: 500 }); }

export async function GET() {
  try { const session = await requireSession("seller"); await connectDatabase(); const store = await StoreModel.findOne({ ownerId: session.userId }).select("_id status").lean(); if (!store || store.status !== "approved") return NextResponse.json({ error: "STORE_NOT_APPROVED" }, { status: 403 }); const products = await ProductModel.find({ storeId: store._id }).sort({ updatedAt: -1 }).lean(); return NextResponse.json({ products }); } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession("seller");
    const parsed = productInputSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
    const storageBase = process.env.IMAGE_STORAGE_BASE_URL?.trim();
    if (!storageBase) return NextResponse.json({ error: "IMAGE_STORAGE_UNCONFIGURED", message: "Configure persistent image storage before publishing seller products." }, { status: 503 });
    if (parsed.data.images.some((image) => !image.url.startsWith(storageBase))) return NextResponse.json({ error: "IMAGE_STORAGE_INVALID" }, { status: 400 });
    await connectDatabase();
    const store = await StoreModel.findOne({ ownerId: session.userId, status: "approved" }).lean();
    if (!store) return NextResponse.json({ error: "STORE_NOT_APPROVED" }, { status: 403 });
    const category = await CategoryModel.findOneAndUpdate({ slug: slugify(parsed.data.category) }, { $setOnInsert: { name: parsed.data.category, slug: slugify(parsed.data.category) } }, { upsert: true, new: true });
    const product = await ProductModel.create({ ...parsed.data, categoryId: category._id, storeId: store._id, slug: `${slugify(parsed.data.name)}-${Date.now()}`, status: parsed.data.status, publishedAt: undefined });
    await InventoryModel.create({ productId: product._id, quantity: parsed.data.quantity, reserved: 0, version: 0 });
    if (parsed.data.quantity > 0) await InventoryMovementModel.create({ productId: product._id, storeId: store._id, type: "opening", quantityDelta: parsed.data.quantity, reason: "Initial product stock", actorId: session.userId });
    return NextResponse.json({ product: { id: String(product._id), status: product.status } }, { status: 201 });
  } catch (error) { return errorResponse(error); }
}
