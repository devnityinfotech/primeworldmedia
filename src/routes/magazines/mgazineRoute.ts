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

magazineRoutes.get("/getAllMagazine", magazineService.getMagazine as RequestHandler);

magazineRoutes.get(
  "/getUserMagazine",
  verifyToken(),
  magazineService.getYourMagazine as RequestHandler
);

magazineRoutes.get(
  "/getMagazineById/:id",
  verifyToken(),
  magazineService.getMagazineById as RequestHandler
);

magazineRoutes.put(
  "/updateMagazine/:id",
  verifyToken(),
  magazineService.updateMagazine as RequestHandler
);

export { magazineRoutes };
