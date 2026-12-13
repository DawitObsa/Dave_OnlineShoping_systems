import { NextResponse } from "next/server";
import { z } from "zod";
import { readSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { getGuestCartToken, hashGuestCartToken } from "@/server/cart-session";
import { CartModel, InventoryModel, OrderModel, OrderStatusEventModel, PaymentModel, ProductModel } from "@/server/models";
import { checkoutSchema } from "@/lib/validation";

export const runtime = "nodejs";
const orderSchema = checkoutSchema.extend({ idempotencyKey: z.string().trim().min(16).max(100) });
type CartItem = { productId: { toString(): string }; variantSku?: string; quantity: number };
type CartRecord = { items: CartItem[] };
type ProductRecord = { _id: { toString(): string }; storeId: unknown; name: string; priceEtb: number; variants: { sku: string; priceEtb: number; stock: number }[] };

export async function POST(request: Request) {
  try {
    const parsed = orderSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
    await connectDatabase();
    const session = await readSession();
    const ownerQuery = session ? { ownerId: session.userId } : { guestTokenHash: hashGuestCartToken(await getGuestCartToken()) };
    const cart = await CartModel.findOne(ownerQuery).lean() as CartRecord | null;
    if (!cart?.items.length) return NextResponse.json({ error: "CART_EMPTY" }, { status: 400 });
    const products = await ProductModel.find({ _id: { $in: cart.items.map((item) => item.productId) }, status: "published" }).lean() as ProductRecord[];
    const productMap = new Map(products.map((product) => [String(product._id), product]));
    const itemData: { productId: unknown; storeId: unknown; nameSnapshot: string; unitPriceEtb: number; quantity: number; lineTotalEtb: number }[] = [];
    for (const cartItem of cart.items) {
      const product = productMap.get(String(cartItem.productId)); if (!product) return NextResponse.json({ error: "PRODUCT_NOT_AVAILABLE" }, { status: 409 });
      const variant = cartItem.variantSku ? product.variants.find((candidate) => candidate.sku === cartItem.variantSku) : undefined;
      const unitPriceEtb = variant?.priceEtb ?? product.priceEtb; if (variant && variant.stock < cartItem.quantity) return NextResponse.json({ error: "INSUFFICIENT_STOCK", productId: String(product._id) }, { status: 409 });
      itemData.push({ productId: product._id, storeId: product.storeId, nameSnapshot: product.name, unitPriceEtb, quantity: cartItem.quantity, lineTotalEtb: unitPriceEtb * cartItem.quantity });
    }
    for (const item of itemData) {
      const reserved = await InventoryModel.findOneAndUpdate({ productId: item.productId, $expr: { $gte: [{ $subtract: ["$quantity", "$reserved"] }, item.quantity] } }, { $inc: { reserved: item.quantity, version: 1 } }, { new: true }).lean();
      if (!reserved) return NextResponse.json({ error: "INSUFFICIENT_STOCK", productId: String(item.productId) }, { status: 409 });
    }
    const subtotalEtb = itemData.reduce((sum, item) => sum + item.lineTotalEtb, 0); const deliveryFeeEtb = parsed.data.fulfillmentMethod === "delivery" ? 0 : 0;
    const order = await OrderModel.create({ customerId: session?.userId, email: parsed.data.email, customerName: parsed.data.name, deliveryAddress: parsed.data.address, city: parsed.data.city, deliveryInstructions: "", items: itemData, subtotalEtb, deliveryFeeEtb, totalEtb: subtotalEtb + deliveryFeeEtb, fulfillmentMethod: parsed.data.fulfillmentMethod, idempotencyKey: parsed.data.idempotencyKey, paymentStatus: "pending", fulfillmentStatus: "pending" });
    await Promise.all([PaymentModel.create({ orderId: order._id, provider: parsed.data.paymentMethod, amountEtb: order.totalEtb, status: "pending" }), OrderStatusEventModel.create({ orderId: order._id, status: "pending", actorId: session?.userId, note: "Order created; payment remains pending until server verification." }), CartModel.updateOne(ownerQuery, { $set: { items: [] } })]);
    return NextResponse.json({ order: { id: String(order._id), totalEtb: order.totalEtb, paymentStatus: order.paymentStatus, fulfillmentStatus: order.fulfillmentStatus } }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) return NextResponse.json({ error: "DUPLICATE_ORDER_REQUEST" }, { status: 409 });
    if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
    console.error("order creation failed", error); return NextResponse.json({ error: "ORDER_CREATION_FAILED" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await readSession();
    if (!session) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    await connectDatabase();
    const orders = await OrderModel.find({ customerId: session.userId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ orders });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
    console.error("customer orders failed", error); return NextResponse.json({ error: "ORDERS_FAILED" }, { status: 500 });
  }
}
