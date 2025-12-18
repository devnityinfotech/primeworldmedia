import { RequestHandler, Router } from "express";
import AuthService from "./AuthService";
import { validate } from "../../utils/validations";
import { createUserValidation } from "./AuthValidations";
import { verifyToken } from "../../utils/auth";

const router = Router();

router.post(
  "/register",
  validate(createUserValidation),
  AuthService.RegisterUser as RequestHandler
);

router.post("/forgotpassword", AuthService.forgotPassword as RequestHandler);

router.post("/updatePassword/:token", AuthService.verifyUser as RequestHandler);

router.post("/login", AuthService.loginUser as RequestHandler);

router.post(
  "/changePassword",
  verifyToken(),
  AuthService.changePassword as RequestHandler
);

router.put(
  "/deleteAccount",
  verifyToken(),
  AuthService.deleteAccount as RequestHandler
);

export { router };
