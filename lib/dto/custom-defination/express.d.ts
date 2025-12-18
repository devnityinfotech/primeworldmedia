import { JwtPayload } from "jsonwebtoken";
import { IUserDoc } from "../../models/User"; // adjust path if needed

declare global {
  namespace Express {
    interface Request {
      user: IUserDoc | JwtPayload | string | any;
    }
  }
}

export {};
