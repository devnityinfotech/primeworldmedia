import { model, Schema } from "mongoose";
import { IAccountsDoc, IAccountsModel } from "../schemas";

const AccountSchema = new Schema<IAccountsDoc>(
  {
    email: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true, toJSON: { getters: true }, toObject: { getters: true } },
);

export const Account = model<IAccountsDoc, IAccountsModel>(
  "Account",
  AccountSchema,
  "accounts",
);
