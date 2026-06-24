import { Request, Response } from "express";
import AuthDao from "../../dao/AuthDao";
import ArticleDao from "../../dao/ArticleDao";
import { Status } from "../../../lib/enums";
import {
  normalizeMetaKeywords,
  toPublicItemPayload,
  toPublicListPayload,
  truncateText,
} from "../../utils/common";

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
        slug: data.slug,
        metaTitle: truncateText(data.metaTitle || data.title, 60),
        metaDescription: truncateText(
          data.metaDescription || data.description,
          160,
        ),
        metaKeywords: normalizeMetaKeywords(data.metaKeywords),
        canonicalUrl: data.canonicalUrl,
        noIndex: data.noIndex !== undefined ? data.noIndex : false,
      });
      return res.status(201).json({
        success: true,
        message: "Article uploaded successfully.",
        data: Article,
      });
    } catch (error: any) {
      console.error("Create article error:", error);
      if (error?.name === "ValidationError") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getAllArticle(req: Request, res: Response) {
    try {
      const data =
        await ArticleDao.getArticle()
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
     
      
      const ArticleId = String(req.params.id);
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
        Article: toPublicItemPayload(Article),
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
      const userId = String(req.user);
      const ArticleId = String(req.params.id);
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

      let finalSlug = data.slug || Article.slug;
      if (!finalSlug && (data.title || Article.title)) {
        finalSlug = await ArticleDao.generateUniqueSlug(data.title || Article.title, Article._id);
      }
      updatePayload.slug = finalSlug;
      updatePayload.metaTitle = truncateText(
        data.metaTitle || data.title || Article.metaTitle || Article.title,
        60,
      );
      updatePayload.metaDescription = truncateText(
        data.metaDescription ||
          data.description ||
          Article.metaDescription ||
          Article.description,
        160,
      );
      updatePayload.metaKeywords = normalizeMetaKeywords(data.metaKeywords);
      updatePayload.canonicalUrl = data.canonicalUrl !== undefined ? data.canonicalUrl : Article.canonicalUrl;
      updatePayload.noIndex = data.noIndex !== undefined ? data.noIndex : false;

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
      const id = String(req.user);
      const ArticleId = String(req.params.id);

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
