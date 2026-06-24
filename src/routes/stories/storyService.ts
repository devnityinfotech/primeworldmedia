import { Request, Response } from "express";
import AuthDao from "../../dao/AuthDao";
import StoriesDao from "../../dao/StoriesDao";
import { Status } from "../../../lib/enums";
import {
  normalizeMetaKeywords,
  toPublicItemPayload,
  toPublicListPayload,
  truncateText,
} from "../../utils/common";
class StoriesService {
  async createStories(req: Request, res: Response) {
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
      const Stories = await StoriesDao.createStories({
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
        message: "Stories uploaded successfully.",
        data: Stories,
      });
    } catch (error: any) {
      console.error("Create stories error:", error);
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

  async getAllStories(req: Request, res: Response) {
    try {
      const data = 
        await StoriesDao.getStories()
      if (!data)
        return res
          .status(404)
          .json({ success: false, message: "No Stories Found" });

      return res.status(200).json({
        success: true,
        message: "Stories fetched successfully.",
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
      const StoriesId = String(req.params.id);
      const Stories = await StoriesDao.getStoriesByIdAndIncrementViews(StoriesId);
      if (!Stories) {

        return res.status(404).json({
          success: false,
          message: "No Stories Found",
          
        });
      }

      return res.status(200).json({
        success: true,
        message: "Stories Found",
        Stories: toPublicItemPayload(Stories),
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error
      });
    }
  }

  async getYourStories(req: Request, res: Response) {
    try {
      const user = req.user;
      const account = await AuthDao.findUserById(user);

      if (!account)
        return res.status(404).json({
          success: false,
          message: "Magazine not found for this user",
        });

      const Stories = await StoriesDao.getYourStories(user);

      if (!Stories || Stories.length === 0) {
        return res.status(200).json({
          success: true,
          message: "No Stories found",
          data: [],
        });
      }
      return res.status(200).json({
        success: true,
        message: "Stories fetched successfully",
        data: Stories || [],
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error
      });
    }
  }

  async updateStories(req: Request, res: Response) {
    try {
      const userId = String(req.user);
      const StoriesId = String(req.params.id);
      const data = req.body.data ? JSON.parse(req.body.data) : {};
      const files = req.files as {
        image?: Express.Multer.File[];
      };
      const image = files?.image?.[0]?.path;
      const user = await AuthDao.findUserById(userId);
      const Stories = await StoriesDao.getStoriesById(StoriesId);

      if (!Stories)
        return res
          .status(404)
          .json({ success: false, message: "No Stories Found" });

      if (Stories.uploadedBy.toString() !== user?._id.toString()) {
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

      let finalSlug = data.slug || Stories.slug;
      if (!finalSlug && (data.title || Stories.title)) {
        finalSlug = await StoriesDao.generateUniqueSlug(data.title || Stories.title, Stories._id);
      }
      updatePayload.slug = finalSlug;
      updatePayload.metaTitle = truncateText(
        data.metaTitle || data.title || Stories.metaTitle || Stories.title,
        60,
      );
      updatePayload.metaDescription = truncateText(
        data.metaDescription ||
          data.description ||
          Stories.metaDescription ||
          Stories.description,
        160,
      );
      updatePayload.metaKeywords = normalizeMetaKeywords(data.metaKeywords);
      updatePayload.canonicalUrl = data.canonicalUrl !== undefined ? data.canonicalUrl : Stories.canonicalUrl;
      updatePayload.noIndex = data.noIndex !== undefined ? data.noIndex : false;

      const updateStories = await StoriesDao.updateStories(StoriesId, updatePayload);
      if (!updateStories)
        return res.status(404).json({
          success: false,
          message: "Magazine not found or update failed",
        });

      return res.status(200).json({
        success: true,
        message: "Magazine updated successfully",
        data: updateStories,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async deleteStories(req: Request, res: Response) {
    try {
      const id = String(req.user);
      const StoriesId = String(req.params.id);

      const user = await AuthDao.findUserById(id);
      const Stories = await StoriesDao.getStoriesById(StoriesId);
      if (!Stories)
        return res
          .status(404)
          .json({ success: false, message: "No Stories Found" });
      if (Stories.uploadedBy.toString() !== user?._id.toString())
        return res.status(401).json({
          success: false,
          message: "Access denied",
        });
      const deletedStories = await StoriesDao.updateStories(StoriesId, {
        status: Status.ARCHIVED,
      });

      if (!deletedStories)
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

export default new StoriesService();
