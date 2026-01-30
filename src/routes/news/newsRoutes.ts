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

newsRoutes.get("/get-news", newsService.getAllNews as RequestHandler);

newsRoutes.get(
  "/getMagazineId/:id",
  newsService.getMagazineById as RequestHandler
);

newsRoutes.get(
  "/getYour-news",
  verifyToken(),
  newsService.getYourNews as RequestHandler
);

newsRoutes.put(
  "/updateNews/:id",
  verifyToken(),
  uploadNewsImage,
  newsService.updateNews as RequestHandler
);

newsRoutes.put(
  "/deleteMagazine/:id",
  verifyToken(),
  newsService.deleteNews as RequestHandler
);

export { newsRoutes };
