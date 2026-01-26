import { Model } from "mongoose";
import { TypesObjectId } from ".";

export interface IAccounts {
  email: string;
}

export interface IAccountsDoc extends IAccounts, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IAccountsModel = Model<IAccountsDoc>;
