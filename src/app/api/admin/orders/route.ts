import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { AuditLogModel, OrderModel, OrderStatusEventModel } from "@/server/models";

export const runtime = "nodejs";
const statusSchema = z.object({ fulfillmentStatus: z.enum(["pending", "processing", "ready", "shipped", "delivered", "cancelled"]), note: z.string().trim().max(500).optional() });
function failure(error: unknown, fallback: string) { if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 }); if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 }); if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 }); console.error(fallback, error); return NextResponse.json({ error: fallback }, { status: 500 }); }

export async function GET() { try { await requireSession("admin"); await connectDatabase(); const orders = await OrderModel.find().sort({ createdAt: -1 }).limit(200).lean(); return NextResponse.json({ orders }); } catch (error) { return failure(error, "ADMIN_ORDERS_FAILED"); } }

export async function PATCH(request: Request) { try { const session = await requireSession("admin"); const orderId = new URL(request.url).searchParams.get("orderId"); const parsed = statusSchema.safeParse(await request.json().catch(() => null)); if (!orderId) return NextResponse.json({ error: "ORDER_ID_REQUIRED" }, { status: 400 }); if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten().fieldErrors }, { status: 400 }); await connectDatabase(); const order = await OrderModel.findById(orderId); if (!order) return NextResponse.json({ error: "ORDER_NOT_FOUND" }, { status: 404 }); order.fulfillmentStatus = parsed.data.fulfillmentStatus; await order.save(); await Promise.all([OrderStatusEventModel.create({ orderId: order._id, status: order.fulfillmentStatus, actorId: session.userId, note: parsed.data.note }), AuditLogModel.create({ actorId: session.userId, action: "admin.order.status_updated", resourceType: "Order", resourceId: orderId, metadata: { status: order.fulfillmentStatus } })]); return NextResponse.json({ order: { id: orderId, fulfillmentStatus: order.fulfillmentStatus } }); } catch (error) { return failure(error, "ADMIN_ORDER_UPDATE_FAILED"); } }
