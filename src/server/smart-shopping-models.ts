import { Schema, model, models } from "mongoose";

const StylePostSchema = new Schema({
  authorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  body: { type: String, required: true, trim: true, maxlength: 2000 },
  visibility: { type: String, enum: ["public", "followers", "private"], default: "public", index: true },
  media: [{ storageKey: String, alt: String }],
  productIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
  status: { type: String, enum: ["published", "hidden", "removed"], default: "published", index: true },
}, { timestamps: true });
StylePostSchema.index({ createdAt: -1, status: 1 });

const StyleReactionSchema = new Schema({
  postId: { type: Schema.Types.ObjectId, ref: "StylePost", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  kind: { type: String, enum: ["like", "love", "inspired"], required: true },
}, { timestamps: true });
StyleReactionSchema.index({ postId: 1, userId: 1 }, { unique: true });

const OutfitVoteSchema = new Schema({
  postId: { type: Schema.Types.ObjectId, ref: "StylePost", required: true, index: true },
  optionId: { type: String, required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });
OutfitVoteSchema.index({ postId: 1, userId: 1 }, { unique: true });

const DiscoveryInteractionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  action: { type: String, enum: ["save", "skip", "undo"], required: true },
}, { timestamps: true });
DiscoveryInteractionSchema.index({ userId: 1, productId: 1, createdAt: -1 });

const ShoppingRoomSchema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  visibility: { type: String, enum: ["private", "link"], default: "private" },
  budgetEtb: { type: Number, min: 0 },
  status: { type: String, enum: ["active", "archived"], default: "active" },
}, { timestamps: true });

const ShoppingRoomMemberSchema = new Schema({
  roomId: { type: Schema.Types.ObjectId, ref: "ShoppingRoom", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  role: { type: String, enum: ["owner", "editor", "viewer"], required: true },
}, { timestamps: true });
ShoppingRoomMemberSchema.index({ roomId: 1, userId: 1 }, { unique: true });

const DealCampaignSchema = new Schema({
  sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
  originalPriceEtb: { type: Number, required: true, min: 0 },
  discountPercent: { type: Number, required: true, min: 1, max: 90 },
  campaignStock: { type: Number, required: true, min: 1 },
  startsAt: { type: Date, required: true, index: true },
  endsAt: { type: Date, required: true, index: true },
  status: { type: String, enum: ["pending", "approved", "paused", "cancelled", "ended"], default: "pending", index: true },
}, { timestamps: true });
DealCampaignSchema.index({ status: 1, startsAt: 1, endsAt: 1 });

const BudgetPlanSchema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  purpose: { type: String, required: true, trim: true, maxlength: 200 },
  budgetEtb: { type: Number, required: true, min: 1 },
  productIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
  visibility: { type: String, enum: ["private", "link"], default: "private" },
}, { timestamps: true });

export const StylePostModel = models.StylePost ?? model("StylePost", StylePostSchema);
export const StyleReactionModel = models.StyleReaction ?? model("StyleReaction", StyleReactionSchema);
export const OutfitVoteModel = models.OutfitVote ?? model("OutfitVote", OutfitVoteSchema);
export const DiscoveryInteractionModel = models.DiscoveryInteraction ?? model("DiscoveryInteraction", DiscoveryInteractionSchema);
export const ShoppingRoomModel = models.ShoppingRoom ?? model("ShoppingRoom", ShoppingRoomSchema);
export const ShoppingRoomMemberModel = models.ShoppingRoomMember ?? model("ShoppingRoomMember", ShoppingRoomMemberSchema);
export const DealCampaignModel = models.DealCampaign ?? model("DealCampaign", DealCampaignSchema);
export const BudgetPlanModel = models.BudgetPlan ?? model("BudgetPlan", BudgetPlanSchema);
