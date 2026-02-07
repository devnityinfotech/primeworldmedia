import { model, Schema } from "mongoose";
import { IMagazinesDoc, IMagazinesModel } from "../schemas";
import { Status } from "../enums";

const MagazineSchema = new Schema<IMagazinesDoc>(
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
    pdf: {
      type: String,
      default:"https://res.cloudinary.com/de8b2z5cj/raw/upload/v1770460912/magazines/pdfs/Untitled.pdf",
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  },
);

export const Magazines = model<IMagazinesDoc, IMagazinesModel>(
  "Magazine",
  MagazineSchema,
  "magazines",
);
