import { RequestHandler, Router } from "express";
import { verifyToken } from "../../utils/auth";
import magazineService from "./magazineService";
import { uploadMagazineFiles } from "../../middlewares/uploadMiddleware";
import { validate } from "../../utils/validations";
import { uploadMagazine } from "./magazineValidation";

const magazineRoutes = Router();

magazineRoutes.post(
  "/upload-magazine",
  verifyToken(),
  validate(uploadMagazine),
  uploadMagazineFiles,
  magazineService.createMagazine as RequestHandler
);

magazineRoutes.put(
  "/deleteMagazine/:id",
  verifyToken(),
  magazineService.deleteMagazine as RequestHandler
);

magazineRoutes.get(
  "/My-Magazine",
  verifyToken(),
  magazineService.MyMagazine as RequestHandler
);
magazineRoutes.get(
  "/getAllMagazine",
  magazineService.getMagazine as RequestHandler
);

magazineRoutes.get(
  "/getUserMagazine",
  verifyToken(),
  magazineService.getYourMagazine as RequestHandler
);

magazineRoutes.get(
  "/getYourMagazineById/:id",
  verifyToken(),
  magazineService.getMagazineById as RequestHandler
);

magazineRoutes.get(
  "/getMagazineById/:id",
  magazineService.findMagazineById as RequestHandler
);

magazineRoutes.put(
  "/updateMagazine/:id",
  verifyToken(),
  validate(uploadMagazine),
  uploadMagazineFiles,
  magazineService.updateMagazine as RequestHandler
);

export { magazineRoutes };
