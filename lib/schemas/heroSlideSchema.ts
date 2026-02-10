import { Model } from "mongoose";
import { TypesObjectId } from ".";

export interface IHeroSlides {
  image: string;
  url: string;
  title: string;
  position: number;
  label: string;
  status: string;
}

export interface IHeroSlidesDoc extends IHeroSlides, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IHeroSlidesModel = Model<IHeroSlidesDoc>;
