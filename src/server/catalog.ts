import { connectDatabase } from "@/server/db";
import { CategoryModel, InventoryModel, ProductModel } from "@/server/models";
import { Types } from "mongoose";

export type CatalogProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
  seller: string;
  location: string;
  image: string;
  description: string;
  stock: number;
  slug: string;
};

type ProductRecord = { _id: { toString(): string }; slug: string; name: string; priceEtb: number; description: string; images: { url?: string }[]; categoryId: { name?: string }; storeId: { name?: string; location?: string }; availableQuantity?: number };

function slugify(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

function mapProduct(product: ProductRecord, stock: number): CatalogProduct {
  return { id: String(product._id), name: product.name, category: product.categoryId?.name ?? "Marketplace", price: product.priceEtb, rating: 0, reviews: 0, seller: product.storeId?.name ?? "Verified seller", location: product.storeId?.location ?? "Ethiopia", image: product.images?.[0]?.url ?? "", description: product.description, stock, slug: product.slug };
}

export async function getPublishedProducts(input: { query?: string; category?: string; page?: number; limit?: number } = {}) {
  await connectDatabase();
  const page = Math.max(1, input.page ?? 1); const limit = Math.min(48, Math.max(1, input.limit ?? 12));
  const filter: Record<string, unknown> = { status: "published" };
  if (input.query?.trim()) filter.$text = { $search: input.query.trim() };
  if (input.category?.trim()) {
    const category = await CategoryModel.findOne({ slug: slugify(input.category) }).select("_id").lean();
    if (!category) return { products: [], page, limit, total: 0, pages: 0 };
    filter.categoryId = category._id;
  }
  const [records, total] = await Promise.all([ProductModel.find(filter).populate("categoryId", "name").populate("storeId", "name location").sort({ publishedAt: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), ProductModel.countDocuments(filter)]);
  const products = records as unknown as ProductRecord[];
  const inventory = await InventoryModel.find({ productId: { $in: products.map((product) => product._id) } }).select("productId quantity reserved").lean();
  const stock = new Map(inventory.map((item) => [String(item.productId), Math.max(0, item.quantity - item.reserved)]));
  return { products: products.map((product) => mapProduct(product, stock.get(String(product._id)) ?? 0)), page, limit, total, pages: Math.ceil(total / limit) };
}

export async function getPublishedProduct(idOrSlug: string) {
  await connectDatabase();
  const query = Types.ObjectId.isValid(idOrSlug) ? { status: "published", $or: [{ slug: idOrSlug }, { _id: idOrSlug }] } : { status: "published", slug: idOrSlug };
  const product = await ProductModel.findOne(query).populate("categoryId", "name").populate("storeId", "name location").lean();
  if (!product) return null;
  const record = product as unknown as ProductRecord;
  const inventory = await InventoryModel.findOne({ productId: record._id }).select("quantity reserved").lean();
  return mapProduct(record, Math.max(0, (inventory?.quantity ?? 0) - (inventory?.reserved ?? 0)));
}
