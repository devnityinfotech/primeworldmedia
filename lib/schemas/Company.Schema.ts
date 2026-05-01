import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";

export type Stage = "Seed" | "Series A" | "Series B" | "Public";

export interface IFounder {
  name: string;
  role: string;
  bio: string;
  avatar: string;
  avatarColor: string;
  twitter?: string;
  linkedin?: string;
}

export interface ICompany {
  id?: string;
  uploadedBy?: TypesObjectId;
  name: string;
  location: string;
  country: string;
  tagline: string;
  description: string;
  longDescription: string;
  logoText: string;
  logoColor: string;
  logoUrl?: string;
  website?: string;
  batch: string;
  batchYear: number;
  founded: number;
  teamSize: number;
  category: string;
  tags: string[];
  size: Stage;
  featured?: boolean;
  founders: IFounder[];
  linkedin?: string;
  twitter?: string;
  crunchbase?: string;
  status: string;
}

export interface ICompanyDoc extends ICompany, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type ICompanyModel = Model<ICompanyDoc>;
