import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

// ─── Sub-types ───────────────────────────────────────────────────────────────

export interface IWebsite {
  label: string;
  url: string;
}

export interface IReference {
  label: string;
  url: string;
}

export interface IBoardMember {
  name: string;
  slug?: string;
  title: string;
  company: string;
  linkedin: string;
  image: string;
  country?: string;
  education?: string;
  occupation?: string;
  organization?: string;
  award?: string;
  website?: IWebsite;
  about?: string[];
  educationSection?: string[];
  career?: string[];
  personalLife?: string[];
  achievements?: string[];
  awardsAndHonors?: string[];
}

export interface IBoardMemberDoc extends IBoardMember, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IBoardMemberModel = Model<IBoardMemberDoc>;

export interface IBoardMemberWithRefs extends IBoardMember {
  references: IReference[];
}
