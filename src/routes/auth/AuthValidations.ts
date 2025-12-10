import Joi from "joi";
import { Status } from "../../../lib/enums";

const createUserValidation = Joi.object({
  name: Joi.string().trim().min(3).max(50).required(),

  emailId: Joi.string().trim().email().required(),

  phoneNo: Joi.string()
    .trim()
    .pattern(/^[0-9]{10}$/)
    .message("Phone number must be 10 digits")
    .required(),

  password: Joi.string().min(6).max(32).required(),

  conformPassword: Joi.string().required().valid(Joi.ref("password")).messages({
    "any.only": "Password and confirm password must match",
  }),

  role: Joi.string()
    .valid(...Object.values(Status))
    .default(Status.ACTIVE),

  attempt: Joi.number().min(0).default(0),

  isLocked: Joi.boolean().default(false),

  lockUntil: Joi.date().allow(null).default(null),
});

export { createUserValidation };
