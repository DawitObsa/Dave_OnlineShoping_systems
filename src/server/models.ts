import { Schema, model, models, type InferSchemaType } from "mongoose";

const timestamps = true;

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, select: false },
  name: { type: String, required: true, trim: true },
  phone: { type: String, trim: true, unique: true, sparse: true },
  roles: { type: [String], enum: ["customer", "seller", "admin"], default: ["customer"] },
  status: { type: String, enum: ["active", "suspended"], default: "active" },
  emailVerifiedAt: { type: Date },
  termsAcceptedAt: { type: Date, required: true },
  privacyConsentAt: { type: Date, required: true },
}, { timestamps });

const StoreSchema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, default: "" },
  location: { type: String, required: true },
  status: { type: String, enum: ["pending", "approved", "suspended", "rejected"], default: "pending" },
}, { timestamps });

const SellerApplicationSchema = new Schema({
  applicantId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  ownerName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String, required: true },
  storeName: { type: String, required: true, trim: true },
  description: { type: String, required: true, maxlength: 2000 },
  category: { type: String, required: true },
  address: { type: String, required: true },
  region: { type: String, required: true },
  status: { type: String, enum: ["draft", "submitted", "under_review", "approved", "rejected"], default: "submitted", index: true },
  submittedAt: { type: Date, default: Date.now },
  reviewedAt: { type: Date },
  reviewNote: { type: String },
}, { timestamps });

const ProductSchema = new Schema({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, index: true },
  description: { type: String, required: true },
  images: [{ url: String, alt: String }],
  priceEtb: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["draft", "pending_review", "published", "rejected", "archived"], default: "draft" },
}, { timestamps });

const InventorySchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, unique: true },
  quantity: { type: Number, required: true, min: 0, default: 0 },
  reserved: { type: Number, required: true, min: 0, default: 0 },
  version: { type: Number, required: true, default: 0 },
}, { timestamps });

const OrderItemSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true },
  nameSnapshot: { type: String, required: true },
  unitPriceEtb: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  lineTotalEtb: { type: Number, required: true, min: 0 },
});

const OrderSchema = new Schema({
  customerId: { type: Schema.Types.ObjectId, ref: "User" },
  email: { type: String, required: true, lowercase: true },
  items: { type: [OrderItemSchema], required: true },
  subtotalEtb: { type: Number, required: true, min: 0 },
  deliveryFeeEtb: { type: Number, required: true, min: 0 },
  totalEtb: { type: Number, required: true, min: 0 },
  paymentStatus: { type: String, enum: ["pending", "authorized", "paid", "failed", "refunded"], default: "pending" },
  fulfillmentStatus: { type: String, enum: ["pending", "processing", "ready", "shipped", "delivered", "cancelled"], default: "pending" },
  fulfillmentMethod: { type: String, enum: ["delivery", "pickup"], required: true },
  idempotencyKey: { type: String, required: true, unique: true },
}, { timestamps });

const PaymentSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
  provider: { type: String, enum: ["chapa", "telebirr", "bank_transfer", "cash_on_delivery"], required: true },
  providerReference: { type: String, sparse: true },
  status: { type: String, enum: ["pending", "successful", "failed", "refunded"], default: "pending" },
  amountEtb: { type: Number, required: true, min: 0 },
  verifiedAt: { type: Date },
}, { timestamps });

export type User = InferSchemaType<typeof UserSchema>;
export const UserModel = models.User ?? model("User", UserSchema);
export const StoreModel = models.Store ?? model("Store", StoreSchema);
export const SellerApplicationModel = models.SellerApplication ?? model("SellerApplication", SellerApplicationSchema);
export const ProductModel = models.Product ?? model("Product", ProductSchema);
export const InventoryModel = models.Inventory ?? model("Inventory", InventorySchema);
export const OrderModel = models.Order ?? model("Order", OrderSchema);
export const PaymentModel = models.Payment ?? model("Payment", PaymentSchema);
