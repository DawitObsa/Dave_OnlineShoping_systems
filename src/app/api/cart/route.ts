import { NextResponse } from "next/server";
import { z } from "zod";
import { readSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { getGuestCartToken, hashGuestCartToken } from "@/server/cart-session";
import { CartModel, ProductModel } from "@/server/models";

export const runtime = "nodejs";
const cartActionSchema = z.object({ action: z.enum(["add", "set", "remove"]), productId: z.string().min(1), variantSku: z.string().trim().max(80).optional(), quantity: z.number().int().nonnegative().max(100).optional() });
type CartItem = { productId: { toString(): string }; variantSku?: string; quantity: number };
type CartRecord = { items: CartItem[] };
type ProductRecord = { _id: { toString(): string }; variants: { sku: string }[] };

async function ownerQuery() {
  const session = await readSession();
  if (session) return { ownerId: session.userId };
  return { guestTokenHash: hashGuestCartToken(await getGuestCartToken()) };
}

function responseError(error: unknown) {
  if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
  console.error("cart request failed", error); return NextResponse.json({ error: "CART_FAILED" }, { status: 500 });
}

export async function GET() {
  try {
    await connectDatabase(); const cart = await CartModel.findOne(await ownerQuery()).lean() as CartRecord | null;
    const productIds = cart?.items.map((item) => item.productId) ?? [];
    const products = await ProductModel.find({ _id: { $in: productIds }, status: "published" }).select("name images priceEtb variants storeId").lean();
    const productMap = new Map(products.map((product) => [String(product._id), product]));
    return NextResponse.json({ items: (cart?.items ?? []).map((item) => ({ ...item, product: productMap.get(String(item.productId)) })).filter((item) => item.product) });
  } catch (error) { return responseError(error); }
}

export async function POST(request: Request) {
  try {
    const parsed = cartActionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
    await connectDatabase();
    const product = await ProductModel.findOne({ _id: parsed.data.productId, status: "published" }).select("_id variants").lean() as ProductRecord | null;
    if (!product) return NextResponse.json({ error: "PRODUCT_NOT_AVAILABLE" }, { status: 404 });
    if (parsed.data.variantSku && !product.variants.some((variant) => variant.sku === parsed.data.variantSku)) return NextResponse.json({ error: "VARIANT_NOT_FOUND" }, { status: 400 });
    const query = await ownerQuery();
    let cart = await CartModel.findOne(query) as unknown as (CartRecord & { save(): Promise<unknown> }) | null;
    if (!cart) cart = new CartModel({ ...query, items: [] }) as unknown as CartRecord & { save(): Promise<unknown> };
    const index = cart.items.findIndex((item) => String(item.productId) === parsed.data.productId && item.variantSku === parsed.data.variantSku);
    if (parsed.data.action === "remove") { if (index >= 0) cart.items.splice(index, 1); }
    else {
      const quantity = parsed.data.action === "add" ? (index >= 0 ? cart.items[index].quantity : 0) + 1 : parsed.data.quantity ?? 0;
      if (quantity === 0) { if (index >= 0) cart.items.splice(index, 1); }
      else if (index >= 0) cart.items[index].quantity = quantity;
      else cart.items.push({ productId: product._id, variantSku: parsed.data.variantSku, quantity });
    }
    await cart.save(); return NextResponse.json({ items: cart.items });
  } catch (error) { return responseError(error); }
}
