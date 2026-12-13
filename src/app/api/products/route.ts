import { NextResponse } from "next/server";
import { connectDatabase } from "@/server/db";
import { CategoryModel, InventoryModel, ProductModel } from "@/server/models";

export const runtime = "nodejs";

function slugify(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

export async function GET(request: Request) {
  const url = new URL(request.url); const page = Math.max(1, Number(url.searchParams.get("page") ?? "1")); const limit = Math.min(48, Math.max(1, Number(url.searchParams.get("limit") ?? "12"))); const q = url.searchParams.get("q")?.trim(); const category = url.searchParams.get("category")?.trim(); const sort = url.searchParams.get("sort") ?? "newest";
  try {
    await connectDatabase();
    const filter: Record<string, unknown> = { status: "published" };
    if (category) {
      const categoryRecord = await CategoryModel.findOne({ slug: slugify(category) }).select("_id").lean();
      if (!categoryRecord) return NextResponse.json({ products: [], page, limit, total: 0, pages: 0 });
      filter.categoryId = categoryRecord._id;
    }
    if (q) filter.$text = { $search: q };
    const sortSpec: Record<string, 1 | -1> = sort === "price_asc" ? { priceEtb: 1 } : sort === "price_desc" ? { priceEtb: -1 } : { publishedAt: -1, createdAt: -1 };
    const [items, total] = await Promise.all([ProductModel.find(filter).populate("storeId", "name location").sort(sortSpec).skip((page - 1) * limit).limit(limit).lean(), ProductModel.countDocuments(filter)]);
    const inventory = await InventoryModel.find({ productId: { $in: items.map((item) => item._id) } }).select("productId quantity reserved").lean(); const stock = new Map(inventory.map((item) => [String(item.productId), Math.max(0, item.quantity - item.reserved)]));
    return NextResponse.json({ products: items.map((item) => ({ ...item, availableQuantity: stock.get(String(item._id)) ?? 0 })), page, limit, total, pages: Math.ceil(total / limit) });
  } catch (error) { if (error instanceof Error && error.message.includes("Database")) return NextResponse.json({ error: "DATABASE_UNCONFIGURED" }, { status: 503 }); console.error("marketplace products failed", error); return NextResponse.json({ error: "PRODUCTS_FAILED" }, { status: 500 }); }
}
