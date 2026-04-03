import { model, Schema } from "mongoose";
import { INewsDoc, INewsModel } from "../schemas";
import { Status } from "../enums";

const NewsSchema = new Schema<INewsDoc>(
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
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  },
);

NewsSchema.index({ status: 1, createdAt: -1 }, { name: "news_status_createdAt_idx" });
NewsSchema.index(
  { uploadedBy: 1, status: 1, createdAt: -1 },
  { name: "news_uploadedBy_status_createdAt_idx" },
);

export const News = model<INewsDoc, INewsModel>("News", NewsSchema, "news");
