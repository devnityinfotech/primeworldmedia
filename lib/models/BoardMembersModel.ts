import { model, Schema } from "mongoose";
import { IBoardMemberDoc, IBoardMemberModel } from "../schemas";

const WebsiteSchema = new Schema(
  {
    label: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false },
);

const boardMemberSchema = new Schema<IBoardMemberDoc, IBoardMemberModel>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    linkedin: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    country: {
      type: String,
    },
    education: {
      type: String,
    },
    occupation: {
      type: String,
    },
    organization: {
      type: String,
    },
    award: {
      type: String,
    },
    website: {
      type: WebsiteSchema,
    },
    about: {
      type: [String],
      default: [],
    },
    educationSection: {
      type: [String],
      default: [],
    },
    career: {
      type: [String],
      default: [],
    },
    personalLife: {
      type: [String],
      default: [],
    },
    achievements: {
      type: [String],
      default: [],
    },
    awardsAndHonors: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  },
);

export const BoardMember = model<IBoardMemberDoc, IBoardMemberModel>(
  "BoardMember",
  boardMemberSchema,
  "boardmembers",
);
