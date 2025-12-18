import { RequestHandler, Router } from "express";
import { verifyToken } from "../../utils/auth";
import magazineService from "./magazineService";
import { uploadMagazineFiles } from "../../middlewares/uploadMiddleware";
import { validate } from "../../utils/validations";
import { uploadMagazine } from "./magazineValidation";

const router = Router();

router.post(
  "/upload-magazine",
  verifyToken(),
  validate(uploadMagazine),
  uploadMagazineFiles,
  magazineService.createMagazine as RequestHandler
);

router.get("/getAllMagazine", magazineService.getMagazine as RequestHandler);

router.get(
  "/getUserMagazine",
  verifyToken(),
  magazineService.getYourMagazine as RequestHandler
);

router.get(
  "/getMagazineById/:id",
  verifyToken(),
  magazineService.getMagazineById as RequestHandler
);

router.put(
  "/updateMagazine/:id",
  verifyToken(),
  magazineService.updateMagazine as RequestHandler
);

export { router };
