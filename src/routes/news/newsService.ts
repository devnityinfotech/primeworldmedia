import { Request, Response } from "express";
import AuthDao from "../../dao/AuthDao";
import NewsDao from "../../dao/NewsDao";
import { Status } from "../../../lib/enums";

const PUBLIC_LIST_DESCRIPTION_LIMIT = 280;

type PublicListItem = {
  description?: string;
};

const toPublicListPayload = <T extends PublicListItem>(items: T[]) =>
  items.map((item) => ({
    ...item,
    description:
      typeof item.description === "string" &&
      item.description.length > PUBLIC_LIST_DESCRIPTION_LIMIT
        ? `${item.description.slice(0, PUBLIC_LIST_DESCRIPTION_LIMIT).trimEnd()}...`
        : item.description,
  }));

class newsService {
  async createNews(req: Request, res: Response) {
    try {
      const data = JSON.parse(req.body.data);
      const files = req.files as {
        image?: Express.Multer.File[];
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
      const data = toPublicListPayload(await NewsDao.getPublicNewsSummaries());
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
      const news = await NewsDao.getNewsByIdAndIncrementViews(newsId);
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
        error,
      });
    }
  }

  async getYourNews(req: Request, res: Response) {
    try {
      // const user = req.user;
      // const account = await AuthDao.findUserById(user);

      // if (!account)
      //   return res.status(404).json({
      //     success: false,
      //     message: "Magazine not found for this user",
      //   });

      // const news = await NewsDao.getYourNews(user);

      // if (!news || news.length === 0) {
      //   return res.status(200).json({
      //     success: true,
      //     message: "No news found",
      //     data: [],
      //   });
      // }
      const news = await NewsDao.getNews();
      if (!news)
        return res
          .status(404)
          .json({ success: false, message: "No News Found" });

      return res.status(200).json({
        success: true,
        message: "News fetched successfully",
        data: news || [],
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error,
      });
    }
  }

  async updateNews(req: Request, res: Response) {
    try {
      //const userId = req.user;
      const newsId = req.params.id;
      const data = req.body.data ? JSON.parse(req.body.data) : {};
      const files = req.files as {
        image?: Express.Multer.File[];
      };
      const image = files?.image?.[0]?.path;
      // const user = await AuthDao.findUserById(userId);
      const news = await NewsDao.getNewsById(newsId);
      if (!news)
        return res
          .status(404)
          .json({ success: false, message: "No news Found" });

      // if (news.uploadedBy.toString() !== user?._id.toString()) {
      //   return res
      //     .status(403)
      //     .json({ success: false, message: "You are not authorized" });
      // }
      const updatePayload: any = {};
      if (image) updatePayload.image = image;
      if (data.title) updatePayload.title = data.title;
      if (data.description) updatePayload.description = data.description;
      if (data.content) updatePayload.content = data.content;
      if (data.category) updatePayload.category = data.category;
      const updateNews = await NewsDao.updateNews(newsId, updatePayload);
      if (!updateNews)
        return res.status(404).json({
          success: false,
          message: "News not found or update failed",
        });

      return res.status(200).json({
        success: true,
        message: "News updated successfully",
        data: updateNews,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async deleteNews(req: Request, res: Response) {
    try {
      const id = req.user;
      const newsId = req.params.id;

      const user = await AuthDao.findUserById(id);
      const news = await NewsDao.getNewsById(newsId);
      if (!news)
        return res
          .status(404)
          .json({ success: false, message: "No news Found" });
      if (news.uploadedBy.toString() !== user?._id.toString())
        return res.status(401).json({
          success: false,
          message: "Access denied",
        });
      const deletedNews = await NewsDao.updateNews(newsId, {
        status: Status.ARCHIVED,
      });

      if (!deletedNews)
        return res
          .status(400)
          .json({ success: false, message: "Unable to delete Magazine" });

      return res
        .status(200)
        .json({ success: true, message: "Magazine Deleted Successfully" });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }
}

export default new newsService();
