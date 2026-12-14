import { Model } from "mongoose";
import { TypesObjectId } from ".";

export interface IMagazines {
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
  pdf?: string;
  linkedArticles?: TypesObjectId[];
}

export interface IMagazinesDoc extends IMagazines, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IMagazinesModel = Model<IMagazinesDoc>;
