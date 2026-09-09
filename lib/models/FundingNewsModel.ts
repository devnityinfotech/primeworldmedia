import { model, Schema } from "mongoose";
import { IFundingNewsDoc, IFundingNewsModel } from "../schemas";
import { Status } from "../enums";

const FundingNewsSchema = new Schema<IFundingNewsDoc>(
  {
    uploadedBy: {
      type: "ObjectId",
      required: true,
      ref: "User",
    },
    title: {
      type: String,
      trim: true,
      required: true,
    },
    description: {
      type: String,
      trim: true,
      required: true,
    },
    content: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
    },
    author: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(Status),
      default: Status.ACTIVE,
      required: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: Number,
      default: 0,
    },
    comments: {
      type: Number,
      trim: true,
      default: 0,
    },
    authorAvatar: {
      type: String,
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
    },
    metaTitle: {
      type: String,
      maxlength: 60,
    },
    metaDescription: {
      type: String,
      maxlength: 160,
    },
    metaKeywords: {
      type: [String],
      default: [],
    },
    canonicalUrl: {
      type: String,
    },
    noIndex: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  },
);

FundingNewsSchema.pre("save", async function (this: any) {
  if (!this.slug) {
    let generatedSlug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const model = this.constructor as any;
    const count = await model.countDocuments({ slug: generatedSlug });
    if (count > 0) {
      generatedSlug = `${generatedSlug}-${Date.now().toString(36)}`;
    }
    this.slug = generatedSlug;
  }
});

FundingNewsSchema.index(
  { status: 1, createdAt: -1 },
  { name: "funding_news_status_createdAt_idx" },
);
FundingNewsSchema.index(
  { uploadedBy: 1, status: 1, createdAt: -1 },
  { name: "funding_news_uploadedBy_status_createdAt_idx" },
);

export const FundingNews = model<IFundingNewsDoc, IFundingNewsModel>(
  "FundingNews",
  FundingNewsSchema,
  "funding_news",
);
