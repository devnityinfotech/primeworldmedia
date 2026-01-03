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
  (req, res, next) => {
    uploadMagazineFiles(req, res, (err) => {
      if (err) {
        console.error("Multer/Cloudinary Error:", err);
        return res.status(400).json({
          success: false,
          message: "File upload failed",
          error: err.message || err,
        });
      }
      next();
    });
  },
  (req, res, next) => {
    console.log("📁 Files received:", req.files);
    next();
  },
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
