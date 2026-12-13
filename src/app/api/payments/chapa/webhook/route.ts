import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { connectDatabase } from "@/server/db";
import { verifyChapaPayment } from "@/server/payments/chapa";
import { OrderModel, PaymentModel } from "@/server/models";

export const runtime = "nodejs";

function validSignature(rawBody: string, request: Request) {
  const secret = process.env.CHAPA_WEBHOOK_SECRET?.trim(); const received = request.headers.get("chapa-signature") ?? request.headers.get("x-chapa-signature");
  if (!secret || !received) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex"); const left = Buffer.from(expected); const right = Buffer.from(received);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: Request) {
  const rawBody = await request.text(); if (!validSignature(rawBody, request)) return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });
  try {
    const payload = JSON.parse(rawBody) as { tx_ref?: string }; if (!payload.tx_ref) return NextResponse.json({ error: "MISSING_TRANSACTION_REFERENCE" }, { status: 400 });
    await connectDatabase(); const payment = await PaymentModel.findOne({ provider: "chapa", providerReference: payload.tx_ref }); if (!payment) return NextResponse.json({ received: true });
    if (payment.status === "successful" || payment.status === "refunded") return NextResponse.json({ received: true, duplicate: true });
    const verified = await verifyChapaPayment(payload.tx_ref); const data = verified?.data as { status?: string; amount?: number | string } | undefined;
    const successful = verified?.status === "success" && data?.status === "success" && Number(data.amount) === payment.amountEtb;
    payment.status = successful ? "successful" : "failed"; payment.verifiedAt = successful ? new Date() : undefined; await payment.save();
    await OrderModel.updateOne({ _id: payment.orderId, paymentStatus: "pending" }, { $set: { paymentStatus: successful ? "paid" : "failed" } }); return NextResponse.json({ received: true });
  } catch (error) { console.error("Chapa webhook failed", error); return NextResponse.json({ error: "WEBHOOK_PROCESSING_FAILED" }, { status: 500 }); }
}
