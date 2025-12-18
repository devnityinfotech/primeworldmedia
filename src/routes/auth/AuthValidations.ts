import Joi from "joi";
import { Status } from "../../../lib/enums";

const createUserValidation = Joi.object({
  name: Joi.string().trim().min(3).max(50).required(),

  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).max(32).required(),

  role: Joi.string()
    .valid(...Object.values(Status))
    .default(Status.ACTIVE),

  attempt: Joi.number().min(0).default(0),

  isLocked: Joi.boolean().default(false),

  lockUntil: Joi.date().allow(null).default(null),
});

export { createUserValidation };
