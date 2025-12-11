import { Model } from "mongoose";
import { TypesObjectId } from ".";


export interface IUser {
  id: TypesObjectId;
  name: string;
  emailId: string;
  phoneNo: string;
  password: string;
  status: string;
  role: string;
  attempt: number;
  isLocked?: boolean;
  lockUntil?: Date;
}

export interface IUserDoc extends IUser, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IUserModel = Model<IUserDoc>;
