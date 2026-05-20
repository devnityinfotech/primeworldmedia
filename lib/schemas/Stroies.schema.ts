import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface IStories {
  id: TypesObjectId;
  uploadedBy: TypesObjectId;
  title: string;
  description: string;
  image: string;
  category: string;
  content?: string;
  date: string;
  author: string;
  status: string;
  views?: number;
  likes?: number;
  comments?: number;
  authorAvatar?: string;
  slug: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  canonicalUrl?: string;
  noIndex?: boolean;
}

export interface IStoriesDoc extends IStories, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IStoriesModel = Model<IStoriesDoc>;
