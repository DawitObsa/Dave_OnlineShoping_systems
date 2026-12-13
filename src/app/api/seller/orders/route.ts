import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { AuditLogModel, OrderModel, OrderStatusEventModel, StoreModel } from "@/server/models";

export const runtime = "nodejs";
const statusSchema = z.object({ fulfillmentStatus: z.enum(["processing", "ready", "shipped", "delivered", "cancelled"]), note: z.string().trim().max(500).optional() });
function errorResponse(error: unknown, fallback: string) { if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 }); if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 }); if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 }); console.error(fallback, error); return NextResponse.json({ error: fallback }, { status: 500 }); }

export async function GET() {
  try { const session = await requireSession("seller"); await connectDatabase(); const store = await StoreModel.findOne({ ownerId: session.userId, status: "approved" }).select("_id").lean(); if (!store) return NextResponse.json({ error: "STORE_NOT_APPROVED" }, { status: 403 }); const orders = await OrderModel.find({ "items.storeId": store._id }).sort({ createdAt: -1 }).lean(); return NextResponse.json({ orders }); } catch (error) { return errorResponse(error, "SELLER_ORDERS_FAILED"); }
}

export async function PATCH(request: Request) {
  try { const session = await requireSession("seller"); const parsed = statusSchema.safeParse(await request.json().catch(() => null)); const orderId = new URL(request.url).searchParams.get("orderId"); if (!orderId) return NextResponse.json({ error: "ORDER_ID_REQUIRED" }, { status: 400 }); if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten().fieldErrors }, { status: 400 }); await connectDatabase(); const store = await StoreModel.findOne({ ownerId: session.userId, status: "approved" }).select("_id").lean(); if (!store) return NextResponse.json({ error: "STORE_NOT_APPROVED" }, { status: 403 }); const order = await OrderModel.findOne({ _id: orderId, "items.storeId": store._id }); if (!order) return NextResponse.json({ error: "ORDER_NOT_FOUND" }, { status: 404 }); order.fulfillmentStatus = parsed.data.fulfillmentStatus; await order.save(); await Promise.all([OrderStatusEventModel.create({ orderId: order._id, status: order.fulfillmentStatus, actorId: session.userId, note: parsed.data.note }), AuditLogModel.create({ actorId: session.userId, action: "seller.order.status_updated", resourceType: "Order", resourceId: orderId, metadata: { status: order.fulfillmentStatus } })]); return NextResponse.json({ order: { id: orderId, fulfillmentStatus: order.fulfillmentStatus } }); } catch (error) { return errorResponse(error, "SELLER_ORDER_UPDATE_FAILED"); }
}
