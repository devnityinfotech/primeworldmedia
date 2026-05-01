import { model, Schema } from "mongoose";
import { ICompanyDoc, ICompanyModel } from "../schemas";
import { Status } from "../enums";

const FounderSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    role: {
      type: String,
      trim: true,
      required: true,
    },
    bio: {
      type: String,
      trim: true,
      required: true,
    },
    avatar: {
      type: String,
      trim: true,
      required: true,
    },
    avatarColor: {
      type: String,
      trim: true,
      required: true,
    },
    twitter: {
      type: String,
      trim: true,
    },
    linkedin: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const CompanySchema = new Schema<ICompanyDoc>(
  {
    id: {
      type: String,
      trim: true,
      required: true,
      unique: true,
      index: true,
    },
    uploadedBy: {
      type: "ObjectId",
      ref: "User",
    },
    name: {
      type: String,
      trim: true,
      required: true,
      index: true,
    },
    location: {
      type: String,
      trim: true,
      required: true,
    },
    country: {
      type: String,
      trim: true,
      required: true,
      index: true,
    },
    tagline: {
      type: String,
      trim: true,
      required: true,
    },
    description: {
      type: String,
      trim: true,
      required: true,
    },
    longDescription: {
      type: String,
      trim: true,
      required: true,
    },
    logoText: {
      type: String,
      trim: true,
      required: true,
    },
    logoColor: {
      type: String,
      trim: true,
      required: true,
    },
    logoUrl: {
      type: String,
      trim: true,
    },
    website: {
      type: String,
      trim: true,
    },
    batch: {
      type: String,
      trim: true,
      required: true,
      index: true,
    },
    batchYear: {
      type: Number,
      required: true,
      index: true,
    },
    founded: {
      type: Number,
      required: true,
    },
    teamSize: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      trim: true,
      required: true,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    size: {
      type: String,
      enum: ["Seed", "Series A", "Series B", "Public"],
      required: true,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    founders: {
      type: [FounderSchema],
      default: [],
    },
    linkedin: {
      type: String,
      trim: true,
    },
    twitter: {
      type: String,
      trim: true,
    },
    crunchbase: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(Status),
      default: Status.ACTIVE,
      required: true,
    },
  },
  {
    timestamps: true,
    id: false,
    toJSON: { getters: true },
    toObject: { getters: true },
  },
);

CompanySchema.index(
  { status: 1, featured: -1, createdAt: -1 },
  { name: "company_status_featured_createdAt_idx" },
);
CompanySchema.index(
  { uploadedBy: 1, status: 1, createdAt: -1 },
  { name: "company_uploadedBy_status_createdAt_idx" },
);

export const Company = model<ICompanyDoc, ICompanyModel>(
  "Company",
  CompanySchema,
  "companies",
);
