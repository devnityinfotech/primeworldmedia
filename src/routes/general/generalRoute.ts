import { RequestHandler, Router } from "express";
import genralService from "./genralService";
import { uploadNewsImage } from "../../middlewares/uploadMiddleware";

const generalRoute = Router();

generalRoute.post("/subscribe", genralService.subscribe as RequestHandler);

generalRoute.post(
  "/upload-banner",
  uploadNewsImage,
  genralService.createHomePage,
);

generalRoute.get("/get-banner", genralService.getBannner);

generalRoute.delete("/delete-banner/:id", genralService.deleteBanner);

export { generalRoute };
