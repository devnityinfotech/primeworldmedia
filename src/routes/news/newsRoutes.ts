import { RequestHandler, Router } from "express";
import { verifyToken } from "../../utils/auth";
import { uploadNewsImage } from "../../middlewares/uploadMiddleware";
import newsService from "./newsService";

const newsRoutes = Router();

newsRoutes.post(
  "/upload-news",
  verifyToken(),
  uploadNewsImage,
  newsService.createNews as RequestHandler
);

export { newsRoutes };
