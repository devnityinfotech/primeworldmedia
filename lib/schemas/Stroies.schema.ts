import { Model } from "mongoose";
import { IMagazines, TypesObjectId } from ".";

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
}

export interface IStoriesDoc extends IMagazines, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IStoriesModel = Model<IStoriesDoc>;
