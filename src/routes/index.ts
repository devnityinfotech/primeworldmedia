import { Router, Request, Response } from "express";
import { magazineRoutes } from "./magazines/mgazineRoute";
import { authRoutes } from "./auth/AuthRoutes";
import { newsRoutes } from "./news/newsRoutes";
import { ArticleRoutes } from "./articles/ArticleRoute";

const routers = Router();

routers.use("/auth", authRoutes);
routers.use("/magazines", magazineRoutes);
routers.use("/news", newsRoutes);
routers.use("/articles", ArticleRoutes);

routers.get("/health-check", (req: Request, res: Response) => {
  return res.status(200).json({ success: true, message: "router health: OK" });
});

export default routers;
