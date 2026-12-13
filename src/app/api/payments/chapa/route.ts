import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { initializeChapaPayment } from "@/server/payments/chapa";
import { OrderModel, PaymentModel } from "@/server/models";

export const runtime = "nodejs";
const inputSchema = z.object({ orderId: z.string().min(1), firstName: z.string().trim().min(2).max(100), lastName: z.string().trim().max(100).optional() });

export async function POST(request: Request) {
  try {
    const session = await requireSession(); const parsed = inputSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
    await connectDatabase();
    const order = await OrderModel.findOne({ _id: parsed.data.orderId, customerId: session.userId }).lean();
    if (!order) return NextResponse.json({ error: "ORDER_NOT_FOUND" }, { status: 404 });
    if (order.paymentStatus !== "pending") return NextResponse.json({ error: "ORDER_PAYMENT_NOT_PENDING" }, { status: 409 });
    const payment = await PaymentModel.findOne({ orderId: order._id, provider: "chapa" }).lean();
    const txRef = payment?.providerReference ?? `BALINA-${String(order._id)}-${Date.now()}`;
    const result = await initializeChapaPayment({ amountEtb: order.totalEtb, email: order.email, firstName: parsed.data.firstName, lastName: parsed.data.lastName, txRef, callbackUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/api/payments/chapa/webhook`, returnUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/checkout?order=${String(order._id)}` });
    await PaymentModel.updateOne({ orderId: order._id, provider: "chapa" }, { $set: { providerReference: txRef, status: "pending", amountEtb: order.totalEtb } }, { upsert: true });
    return NextResponse.json({ checkoutUrl: (result?.data as { checkout_url?: string } | undefined)?.checkout_url, txRef });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    if (error instanceof Error && error.message.includes("Chapa is not configured")) return NextResponse.json({ error: "CHAPA_UNCONFIGURED" }, { status: 503 });
    if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 });
    console.error("Chapa initialization failed", error); return NextResponse.json({ error: "CHAPA_INITIALIZATION_FAILED" }, { status: 502 });
  }
}
