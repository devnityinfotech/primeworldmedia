import { RequestHandler, Router } from "express";
import { verifyToken } from "../../utils/auth";
import { uploadNewsImage } from "../../middlewares/uploadMiddleware";
import FundingNewsService from "./fundingNewsService";

const fundingNewsRoutes = Router();

fundingNewsRoutes.post(
  "/upload-funding-news",
  verifyToken(),
  uploadNewsImage,
  FundingNewsService.createFundingNews as RequestHandler,
);

fundingNewsRoutes.get(
  "/get-funding-news",
  FundingNewsService.getAllFundingNews as RequestHandler,
);

fundingNewsRoutes.get(
  "/getFundingNewsId/:id",
  FundingNewsService.getFundingNewsById as RequestHandler,
);

fundingNewsRoutes.get(
  "/getYour-funding-news",
  verifyToken(),
  FundingNewsService.getYourFundingNews as RequestHandler,
);

fundingNewsRoutes.put(
  "/updateFundingNews/:id",
  verifyToken(),
  uploadNewsImage,
  FundingNewsService.updateFundingNews as RequestHandler,
);

fundingNewsRoutes.put(
  "/deleteFundingNews/:id",
  verifyToken(),
  FundingNewsService.deleteFundingNews as RequestHandler,
);

export { fundingNewsRoutes };
