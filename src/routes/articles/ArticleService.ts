import { Request, Response } from "express";
import AuthDao from "../../dao/AuthDao";
import ArticleDao from "../../dao/ArticleDao";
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

class articleService {
  async createArticle(req: Request, res: Response) {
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
      const Article = await ArticleDao.createArticle({
        ...data,
        uploadedBy: user,
        image: image,
        author: account.name,
      });
      return res.status(201).json({
        success: true,
        message: "Article uploaded successfully.",
        data: Article,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getAllArticle(req: Request, res: Response) {
    try {
      const data = toPublicListPayload(
        await ArticleDao.getPublicArticleSummaries(),
      );
      if (!data)
        return res
          .status(404)
          .json({ success: false, message: "No Article Found" });

      return res.status(200).json({
        success: true,
        message: "Article fetched successfully.",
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
     
      
      const ArticleId = req.params.id;
      const Article = await ArticleDao.getArticleByIdAndIncrementViews(ArticleId);
      if (!Article) {
        return res.status(404).json({
          success: false,
          message: "No Article Found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Article Found",
        Article,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error
      });
    }
  }

  async getYourArticle(req: Request, res: Response) {
    try {
      const user = req.user;
      const account = await AuthDao.findUserById(user);

      if (!account)
        return res.status(404).json({
          success: false,
          message: "Magazine not found for this user",
        });

      const Article = await ArticleDao.getYourArticle(user);

      if (!Article || Article.length === 0) {
        return res.status(200).json({
          success: true,
          message: "No Article found",
          data: [],
        });
      }
      return res.status(200).json({
        success: true,
        message: "Article fetched successfully",
        data: Article || [],
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error
      });
    }
  }

  async updateArticle(req: Request, res: Response) {
    try {
      const userId = req.user;
      const ArticleId = req.params.id;
      const data = req.body.data ? JSON.parse(req.body.data) : {};
      const files = req.files as {
        image?: Express.Multer.File[];
      };
      const image = files?.image?.[0]?.path;
      const user = await AuthDao.findUserById(userId);
      const Article = await ArticleDao.getArticleById(ArticleId);

      if (!Article)
        return res
          .status(404)
          .json({ success: false, message: "No Article Found" });

      if (Article.uploadedBy.toString() !== user?._id.toString()) {
        return res
          .status(403)
          .json({ success: false, message: "You are not authorized" });
      }
      const updatePayload: any = {};
      if (image) updatePayload.image = image;
      if (data.title) updatePayload.title = data.title;
      if (data.description) updatePayload.description = data.description;
      if (data.content) updatePayload.content = data.content;
      if (data.category) updatePayload.category = data.category;

      const updateArticle = await ArticleDao.updateArticle(ArticleId, updatePayload);
      if (!updateArticle)
        return res.status(404).json({
          success: false,
          message: "Magazine not found or update failed",
        });

      return res.status(200).json({
        success: true,
        message: "Magazine updated successfully",
        data: updateArticle,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async deleteArticle(req: Request, res: Response) {
    try {
      const id = req.user;
      const ArticleId = req.params.id;

      const user = await AuthDao.findUserById(id);
      const Article = await ArticleDao.getArticleById(ArticleId);
      if (!Article)
        return res
          .status(404)
          .json({ success: false, message: "No Article Found" });
      if (Article.uploadedBy.toString() !== user?._id.toString())
        return res.status(401).json({
          success: false,
          message: "Access denied",
        });
      const deletedArticle = await ArticleDao.updateArticle(ArticleId, {
        status: Status.ARCHIVED,
      });

      if (!deletedArticle)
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

export default new articleService();
