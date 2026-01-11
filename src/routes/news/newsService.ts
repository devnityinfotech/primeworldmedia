import { Request, Response } from "express";
import AuthDao from "../../dao/AuthDao";
import NewsDao from "../../dao/NewsDao";
class newsService {
  async createNews(req: Request, res: Response) {
    try {
      const data = JSON.parse(req.body.data);
      const files = req.files as {
        image?: Express.Multer.File[];
        pdf?: Express.Multer.File[];
      };
      const image = files?.image?.[0]?.path;

      if (!image) {
        return res.status(400).json({
          success: false,
          message: "Image is required.",
        });
      }

      const user = req.user;
      const account = await AuthDao.findUserById(user);
      if (!account)
        return res.status(404).json({
          success: false,
          message: "User Not Found required.",
        });
      const News = await NewsDao.createNews({
        ...data,
        uploadedBy: user,
        image: image,
        author: account.name,
      });
      return res.status(201).json({
        success: true,
        message: "News uploaded successfully.",
        data: News,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getAllNews(req: Request, res: Response) {
    try {
      const data = await NewsDao.getNews();
      if (!data)
        return res
          .status(404)
          .json({ success: false, message: "No News Found" });

      return res.status(200).json({
        success: true,
        message: "News fetched successfully.",
        data: data,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getMagazineById(req: Request, res: Response) {
    try {
      const newsId = req.params.id;
      const news = await NewsDao.getNewsById(newsId);
      if (!news) {
        return res.status(404).json({
          success: false,
          message: "No News Found",
        });
      }
      return res.status(200).json({
        success: true,
        message: "News Found",
        news,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getYourNews(req: Request, res: Response) {
    try {
      const user = req.user;
      
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }
}

export default new newsService();
