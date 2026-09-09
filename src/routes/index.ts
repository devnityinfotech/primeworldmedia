import { Router, Request, Response } from "express";
import { magazineRoutes } from "./magazines/mgazineRoute";
import { authRoutes } from "./auth/AuthRoutes";
import { newsRoutes } from "./news/newsRoutes";
import { ArticleRoutes } from "./articles/ArticleRoute";
import { generalRoute } from "./general/generalRoute";
import { StoriesRoutes } from "./stories/storyRoutes";
import { BoardMemberRoutes } from "./advisory-board-members/BoardMembersRoute";
import { CompanyRoutes } from "./companies/companyRoutes";
import { fundingNewsRoutes } from "./funding-news/fundingNewsRoute";

const routers = Router();

routers.use("/auth", authRoutes);
routers.use("/magazines", magazineRoutes);
routers.use("/news", newsRoutes);
routers.use("/articles", ArticleRoutes);
routers.use("/general", generalRoute);
routers.use("/stories", StoriesRoutes);
routers.use("/advisory-board-members", BoardMemberRoutes);
routers.use("/companies", CompanyRoutes);
routers.use("/funding-news", fundingNewsRoutes);

routers.get("/health-check", (req: Request, res: Response) => {
  return res.status(200).json({ success: true, message: "router health: OK" });
});

export default routers;
