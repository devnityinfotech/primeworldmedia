import { RequestHandler, Router } from "express";
import { verifyToken } from "../../utils/auth";
import { uploadNewsImage } from "../../middlewares/uploadMiddleware";
import StoriesService from "./storyService";

const StoriesRoutes = Router();

StoriesRoutes.post(
  "/upload-Stories",
  verifyToken(),
  uploadNewsImage,
  StoriesService.createStories as RequestHandler
);

StoriesRoutes.get("/get-Stories", StoriesService.getAllStories as RequestHandler);

StoriesRoutes.get(
  "/getMagazineId/:id",
  StoriesService.getMagazineById as RequestHandler
);

StoriesRoutes.get(
  "/getYour-Stories",
  verifyToken(),
  StoriesService.getYourStories as RequestHandler
);

StoriesRoutes.put(
  "/updateStories/:id",
  verifyToken(),
  uploadNewsImage,
  StoriesService.updateStories as RequestHandler
);

StoriesRoutes.put(
  "/deleteMagazine/:id",
  verifyToken(),
  StoriesService.deleteStories as RequestHandler
);

export { StoriesRoutes };
