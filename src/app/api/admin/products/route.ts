import { NextResponse } from "next/server";
import { requireSession } from "@/server/auth";
import { connectDatabase } from "@/server/db";
import { ProductModel } from "@/server/models";

export const runtime = "nodejs";

export async function GET() { try { await requireSession("admin"); await connectDatabase(); const products = await ProductModel.find({ status: "pending_review" }).populate("storeId", "name ownerId").sort({ createdAt: 1 }).lean(); return NextResponse.json({ products }); } catch (error) { if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 }); if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 }); if (error instanceof Error && error.message.includes("Database is not configured")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 }); return NextResponse.json({ error: "ADMIN_PRODUCTS_FAILED" }, { status: 500 }); } }
