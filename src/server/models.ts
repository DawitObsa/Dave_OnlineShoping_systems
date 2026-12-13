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
  sku: { type: String, required: true, trim: true, index: true },
  brand: { type: String, trim: true },
  subcategory: { type: String, trim: true },
  condition: { type: String, enum: ["new", "used", "refurbished"], default: "new" },
  description: { type: String, required: true },
  tags: { type: [String], default: [] },
  images: [{ url: String, alt: String }],
  priceEtb: { type: Number, required: true, min: 0 },
  originalPriceEtb: { type: Number, min: 0 },
  variants: [{ sku: String, name: String, priceEtb: Number, stock: Number, options: Schema.Types.Mixed, imageUrl: String }],
  deliveryAvailable: { type: Boolean, default: true },
  pickupAvailable: { type: Boolean, default: false },
  processingDays: { type: Number, min: 0, max: 90, default: 3 },
  returnPolicy: { type: String, maxlength: 2000 },
  rejectionReason: { type: String, maxlength: 1000 },
  publishedAt: { type: Date },
  status: { type: String, enum: ["draft", "pending_review", "published", "rejected", "archived"], default: "draft" },
}, { timestamps });
ProductSchema.index({ sku: 1, storeId: 1 }, { unique: true });
ProductSchema.index({ name: "text", description: "text", brand: "text", tags: "text" });

const CategorySchema = new Schema({ name: { type: String, required: true, trim: true }, slug: { type: String, required: true, unique: true, lowercase: true }, active: { type: Boolean, default: true } }, { timestamps: true });

const InventoryMovementSchema = new Schema({ productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true }, storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true }, type: { type: String, enum: ["opening", "sale", "adjustment", "return"], required: true }, quantityDelta: { type: Number, required: true }, reason: { type: String, required: true, maxlength: 300 }, actorId: { type: Schema.Types.ObjectId, ref: "User", required: true } }, { timestamps: true });

const AuditLogSchema = new Schema({ actorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true }, action: { type: String, required: true }, resourceType: { type: String, required: true }, resourceId: { type: String, required: true }, metadata: { type: Schema.Types.Mixed } }, { timestamps: true });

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
  customerName: { type: String, required: true },
  deliveryAddress: { type: String, required: true },
  city: { type: String, required: true },
  deliveryInstructions: { type: String, default: "" },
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

const CartSchema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, ref: "User", unique: true, sparse: true, index: true },
  guestTokenHash: { type: String, unique: true, sparse: true, index: true },
  items: [{ productId: { type: Schema.Types.ObjectId, ref: "Product", required: true }, variantSku: String, quantity: { type: Number, required: true, min: 1 } }],
}, { timestamps });

const OrderStatusEventSchema = new Schema({ orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true }, status: { type: String, required: true }, actorId: { type: Schema.Types.ObjectId, ref: "User" }, note: String }, { timestamps: true });

const WishlistSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: "User", required: true }, productId: { type: Schema.Types.ObjectId, ref: "Product", required: true } }, { timestamps: true });
WishlistSchema.index({ userId: 1, productId: 1 }, { unique: true });

const ReviewSchema = new Schema({ productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true }, customerId: { type: Schema.Types.ObjectId, ref: "User", required: true }, orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true }, rating: { type: Number, required: true, min: 1, max: 5 }, body: { type: String, required: true, maxlength: 2000 }, status: { type: String, enum: ["pending", "published", "rejected"], default: "pending" } }, { timestamps: true });
ReviewSchema.index({ productId: 1, customerId: 1, orderId: 1 }, { unique: true });

const DeliveryZoneSchema = new Schema({ name: { type: String, required: true }, regions: [{ type: String }], feeEtb: { type: Number, required: true, min: 0 }, active: { type: Boolean, default: true } }, { timestamps: true });
const PickupLocationSchema = new Schema({ name: { type: String, required: true }, address: { type: String, required: true }, instructions: String, active: { type: Boolean, default: true } }, { timestamps: true });
const NotificationSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true }, type: { type: String, required: true }, title: { type: String, required: true }, body: { type: String, required: true }, readAt: Date }, { timestamps: true });
const SupportTicketSchema = new Schema({ requesterId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true }, subject: { type: String, required: true, maxlength: 200 }, body: { type: String, required: true, maxlength: 5000 }, status: { type: String, enum: ["open", "in_progress", "resolved", "closed"], default: "open" } }, { timestamps: true });

export type User = InferSchemaType<typeof UserSchema>;
export const UserModel = models.User ?? model("User", UserSchema);
export const StoreModel = models.Store ?? model("Store", StoreSchema);
export const SellerApplicationModel = models.SellerApplication ?? model("SellerApplication", SellerApplicationSchema);
export const ProductModel = models.Product ?? model("Product", ProductSchema);
export const CategoryModel = models.Category ?? model("Category", CategorySchema);
export const InventoryModel = models.Inventory ?? model("Inventory", InventorySchema);
export const InventoryMovementModel = models.InventoryMovement ?? model("InventoryMovement", InventoryMovementSchema);
export const AuditLogModel = models.AuditLog ?? model("AuditLog", AuditLogSchema);
export const OrderModel = models.Order ?? model("Order", OrderSchema);
export const PaymentModel = models.Payment ?? model("Payment", PaymentSchema);
export const CartModel = models.Cart ?? model("Cart", CartSchema);
export const OrderStatusEventModel = models.OrderStatusEvent ?? model("OrderStatusEvent", OrderStatusEventSchema);
export const WishlistModel = models.Wishlist ?? model("Wishlist", WishlistSchema);
export const ReviewModel = models.Review ?? model("Review", ReviewSchema);
export const DeliveryZoneModel = models.DeliveryZone ?? model("DeliveryZone", DeliveryZoneSchema);
export const PickupLocationModel = models.PickupLocation ?? model("PickupLocation", PickupLocationSchema);
export const NotificationModel = models.Notification ?? model("Notification", NotificationSchema);
export const SupportTicketModel = models.SupportTicket ?? model("SupportTicket", SupportTicketSchema);
