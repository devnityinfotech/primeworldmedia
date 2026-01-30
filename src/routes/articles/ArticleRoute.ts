import { RequestHandler, Router } from "express";
import { verifyToken } from "../../utils/auth";
import { uploadNewsImage } from "../../middlewares/uploadMiddleware";
import ArticleService from "./ArticleService";

const ArticleRoutes = Router();

ArticleRoutes.post(
  "/upload-Article",
  verifyToken(),
  uploadNewsImage,
  ArticleService.createArticle as RequestHandler,
);

ArticleRoutes.get(
  "/get-Article",
  ArticleService.getAllArticle as RequestHandler,
);

ArticleRoutes.get(
  "/getMagazineId/:id",
  ArticleService.getMagazineById as RequestHandler,
);

ArticleRoutes.get(
  "/getYour-Article",
  verifyToken(),
  ArticleService.getYourArticle as RequestHandler,
);

ArticleRoutes.put(
  "/updateArticle/:id",
  verifyToken(),
  uploadNewsImage,
  ArticleService.updateArticle as RequestHandler,
);

ArticleRoutes.put(
  "/deleteMagazine/:id",
  verifyToken(),
  ArticleService.deleteArticle as RequestHandler,
);

export { ArticleRoutes };
