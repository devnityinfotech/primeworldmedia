import { model, Schema } from "mongoose";
import { IUserDoc, IUserModel } from "../schemas";
import { Role, Status } from "../enums";
import { number } from "joi";

const UserSchema = new Schema<IUserDoc>(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    emailId: {
      type: String,
      trim: true,
      required: true,
    },
    phoneNo: {
      type: String,
      trim: true,
      required: true,
    },
    password: {
      type: String,
      trim: true,
      required: true,
    },
    // conformPassword: {
    //   type: String,
    //   trim: true,
    //   required: true,
    // },
    role: {
      type: String,
      enum: Object.values(Role),
      default: Role.USER,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(Status),
      default: Status.ACTIVE,
      required: true,
    },
    attempt: {
      type: Number,
      default: 0,
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  }
);

export const User = model<IUserDoc, IUserModel>("User", UserSchema, "users");
