import { Request, Response } from "express";
import AuthDao from "../../dao/AuthDao";
import FundingNewsDao from "../../dao/FundingNewsDao";
import { Status } from "../../../lib/enums";
import {
  normalizeMetaKeywords,
  toPublicItemPayload,
  truncateText,
} from "../../utils/common";

class FundingNewsService {
  async createFundingNews(req: Request, res: Response) {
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
      if (!account) {
        return res.status(404).json({
          success: false,
          message: "User Not Found.",
        });
      }

      const item = await FundingNewsDao.createFundingNews({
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
        message: "Funding news uploaded successfully.",
        data: item,
      });
    } catch (error: any) {
      console.error("Create funding news error:", error);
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

  async getAllFundingNews(req: Request, res: Response) {
    try {
      const data = await FundingNewsDao.getFundingNews();
      if (!data) {
        return res
          .status(404)
          .json({ success: false, message: "No Funding News Found" });
      }

      return res.status(200).json({
        success: true,
        message: "Funding News fetched successfully.",
        data: data,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getFundingNewsById(req: Request, res: Response) {
    try {
      const id = String(req.params.id);
      const item = await FundingNewsDao.getFundingNewsByIdAndIncrementViews(id);
      if (!item) {
        return res.status(404).json({
          success: false,
          message: "No Funding News Found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Funding News Found",
        fundingNews: toPublicItemPayload(item),
        data: toPublicItemPayload(item),
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error,
      });
    }
  }

  async getYourFundingNews(req: Request, res: Response) {
    try {
      const user = req.user;
      const data = await FundingNewsDao.getYourFundingNews(user);
      if (!data) {
        return res 

          .status(404)
          .json({ success: false, message: "No Funding News Found" });
      }

      return res.status(200).json({
        success: true,
        message: "Funding News fetched successfully",
        data: data || [],
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error,
      });
    }
  }

  async updateFundingNews(req: Request, res: Response) {
    try {
      const id = String(req.params.id);
      const data = req.body.data ? JSON.parse(req.body.data) : {};
      const files = req.files as {
        image?: Express.Multer.File[];
      };
      const image = files?.image?.[0]?.path;
      const existing = await FundingNewsDao.getFundingNewsById(id);

      if (!existing) {
        return res
          .status(404)
          .json({ success: false, message: "No Funding News Found" });
      }

      const updatePayload: any = {};

      if (image) updatePayload.image = image;
      if (data.title) updatePayload.title = data.title;
      if (data.date) updatePayload.date = data.date;
      if (data.description) updatePayload.description = data.description;
      if (data.content) updatePayload.content = data.content;
      if (data.category) updatePayload.category = data.category;

      let finalSlug = data.slug || existing.slug;
      if (!finalSlug && (data.title || existing.title)) {
        finalSlug = await FundingNewsDao.generateUniqueSlug(
          data.title || existing.title,
          existing._id,
        );
      }
      updatePayload.slug = finalSlug;
      updatePayload.metaTitle = truncateText(
        data.metaTitle || data.title || existing.metaTitle || existing.title,
        60,
      );
      updatePayload.metaDescription = truncateText(
        data.metaDescription ||
          data.description ||
          existing.metaDescription ||
          existing.description,
        160,
      );
      updatePayload.metaKeywords = normalizeMetaKeywords(data.metaKeywords);
      updatePayload.canonicalUrl =
        data.canonicalUrl !== undefined ? data.canonicalUrl : existing.canonicalUrl;
      updatePayload.noIndex =
        data.noIndex !== undefined ? data.noIndex : false;

      const updated = await FundingNewsDao.updateFundingNews(id, updatePayload);
      if (!updated) {
        return res.status(404).json({
          success: false,
          message: "Funding news not found or update failed",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Funding news updated successfully",
        data: updated,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async deleteFundingNews(req: Request, res: Response) {
    try {
      const userId = String(req.user);
      const id = String(req.params.id);

      const user = await AuthDao.findUserById(userId);
      const existing = await FundingNewsDao.getFundingNewsById(id);
      if (!existing) {
        return res
          .status(404)
          .json({ success: false, message: "No Funding News Found" });
      }

      if (existing.uploadedBy.toString() !== user?._id.toString()) {
        return res.status(401).json({
          success: false,
          message: "Access denied",
        });
      }

      const deleted = await FundingNewsDao.updateFundingNews(id, {
        status: Status.ARCHIVED,
      });

      if (!deleted) {
        return res
          .status(400)
          .json({ success: false, message: "Unable to delete Funding News" });
      }

      return res
        .status(200)
        .json({ success: true, message: "Funding News Deleted Successfully" });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }
}

export default new FundingNewsService();
