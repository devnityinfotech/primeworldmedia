import { Model } from "mongoose";
import { IMagazines, TypesObjectId } from ".";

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
}

export interface INewsDoc extends IMagazines, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type INewsModel = Model<INewsDoc>;
