import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface INews {
  id: TypesObjectId;
  uploadedBy: TypesObjectId;
  title: string;
  description: string;
  content?: string;
  image: string;
  category: string;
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

export interface INewsDoc extends INews, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type INewsModel = Model<INewsDoc>;
