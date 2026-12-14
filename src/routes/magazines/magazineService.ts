import { Request, Response } from "express";
import MagazinesDao from "../../dao/MagazinesDao";
import AuthDao from "../../dao/AuthDao";
import { Status } from "../../../lib/enums";
import util from "util";
import { v2 as cloudinary } from "cloudinary";
import {
  toPublicItemPayload,
  toPublicListPayload,
} from "../../utils/common";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

function normalizeLinkedArticleIds(value: unknown): string[] {
  let rawItems: unknown[] = [];

  if (Array.isArray(value)) {
    rawItems = value;
  } else if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        rawItems = parsed;
      }
    } catch {
      rawItems = value.split(",").map((item) => item.trim());
    }
  }

  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const item of rawItems) {
    const id =
      typeof item === "string"
        ? item.trim()
        : item && typeof item === "object" && "_id" in item
          ? String((item as { _id?: unknown })._id || "").trim()
          : "";
    if (!OBJECT_ID_REGEX.test(id) || seen.has(id)) {
      continue;
    }
    seen.add(id);
    normalized.push(id);
  }

  return normalized;
}

class MagazineService {
  // async createMagazine(req: Request, res: Response) {
  //   try {
  //     let data;
  //     try {
  //       data =
  //         typeof req.body.data === "string"
  //           ? JSON.parse(req.body.data)
  //           : req.body.data;
  //     } catch (parseError) {
  //       return res.status(400).json({
  //         success: false,
  //         message: "Invalid JSON format in data field",
  //       });
  //     }

  //     const files = req.files as
  //       | { image?: Express.Multer.File[]; pdf?: Express.Multer.File[] }
  //       | undefined;
  //     const image = (files?.image?.[0] as any)?.path; // Cloudinary hosted URL
  //     const pdfPublicId =
  //       (files?.pdf?.[0] as any)?.public_id ||
  //       (files?.pdf?.[0] as any)?.filename;

  //     const pdfUrl = cloudinary.url(pdfPublicId, {
  //       resource_type: "raw",
  //       folder: "magazines/pdfs",
  //       format: "pdf", // 🔥 forces .pdf extension
  //     });

  //     // Database entry

  //     // if (!image || !pdf) {
  //     //   return res.status(400).json({
  //     //     success: false,
  //     //     message: "Both image and PDF file are required.",
  //     //   });
  //     // }

  //     const _id = req.user;
  //     if (!_id) {
  //       return res
  //         .status(401)
  //         .json({ success: false, message: "Unauthorized" });
  //     }

  //     const user = await AuthDao.findUserById(_id);

  //     const uploadMagazine = await MagazinesDao.createMagazine({
  //       ...data,
  //       author: user?.name || "Unknown",
  //       uploadedBy: _id,
  //       image,
  //       pdf: pdfUrl,
  //     });

  //     if (!uploadMagazine) {
  //       return res.status(500).json({
  //         success: false,
  //         message: "Failed to upload magazine.",
  //       });
  //     }

  //     return res.status(201).json({
  //       success: true,
  //       message: "Magazine uploaded successfully.",
  //       data: uploadMagazine,
  //     });
  //   } catch (err) {
  //     // Ye line terminal mein object ko poora khol degi
  //     console.log(
  //       "DETAILED ERROR:",
  //       util.inspect(err, { showHidden: false, depth: null, colors: true })
  //     );

  //     return res.status(500).json({
  //       success: false,
  //       message: "Internal Server Error",
  //       error: String(err),
  //     });
  //   }
  // }

  async createMagazine(req: Request, res: Response) {
    try {
      const data =
        typeof req.body.data === "string"
          ? JSON.parse(req.body.data)
          : req.body.data;

      const files = req.files as {
        image?: Express.Multer.File[];
        //pdf?: Express.Multer.File[];
      };

      const image = files?.image?.[0]?.path;
      // const pdf = files?.pdf?.[0]?.path;

      if (!image) {
        return res.status(400).json({
          success: false,
          message: "image is required.",
        });
      }

      const userId = req.user;
      const user = await AuthDao.findUserById(userId);
      const linkedArticles = normalizeLinkedArticleIds(data?.linkedArticles);

      const uploadMagazine = await MagazinesDao.createMagazine({
        ...data,
        linkedArticles,
        author: user?.name,
        uploadedBy: userId,
        image,
      });

      if (!uploadMagazine) {
        return res.status(500).json({
          success: false,
          message: "Failed to upload magazine. Please try again.",
        });
      }

      return res.status(201).json({
        success: true,
        message: "Magazine uploaded successfully.",
        data: uploadMagazine,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getMagazine(req: Request, res: Response) {
    try {
      const magazine = toPublicListPayload(
        await MagazinesDao.getPublicMagazineSummaries(),
      );

      if (!magazine || magazine.length === 0)
        return res.status(404).json({
          success: false,
          message: "No magazines found.",
        });

      return res.status(200).json({
        success: true,
        message: "Magazines fetched successfully.",
        data: magazine,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }
  async getYourMagazine(req: Request, res: Response) {
    try {
      const id = String(req.user);
      if (!id)
        return res.status(401).json({
          success: false,
          message: "Unauthorized access. Please login again.",
        });

      const magazines = await MagazinesDao.getMagazineByUser(id);

      if (!magazines)
        return res.status(404).json({
          success: false,
          message: "No magazines found.",
        });

      return res.status(200).json({
        success: true,
        message: "Magazines fetched successfully.",
        posts: magazines,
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
      const magazineid = String(req.params.id);

      if (!magazineid)
        return res.status(401).json({
          success: false,
          message: "Please Provide Valid Id.",
        });

      const magazine = await MagazinesDao.getMagazineById(magazineid);
      return res.status(200).json({
        success: true,
        message: "Magazines fetched successfully.",
        data: toPublicItemPayload(magazine),
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async MyMagazine(req: Request, res: Response) {
    try {
      const id = String(req.params.id);

      const magazine = await MagazinesDao.getMyMagazineById(id);

      if (!magazine) {
        return res.status(404).json({
          success: false,
          message: "Magazine not found",
        });
      }
      const currentViews = magazine.views ?? 0;

      const updatedMagazine = await MagazinesDao.updateMagazineById(id, {
        views: currentViews + 1,
      });

      return res.status(200).json({
        success: true,
        message: "Magazine fetched successfully",
        data: magazine,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async deleteMagazine(req: Request, res: Response) {
    try {
      const magazineid = String(req.params.id);
      const id = String(req.user);

      const user = await AuthDao.findUserById(id);

      if (!user)
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });

      if (!magazineid)
        return res.status(401).json({
          success: false,
          message: "Please Provide Valid Id.",
        });

      const magazine = await MagazinesDao.getMagazineById(magazineid);

      if (String(magazine?.uploadedBy) !== String(id))
        return res.status(403).json({
          success: false,
          message: "You are not authorized to perform this action.",
        });

      const deletedMagazine = await MagazinesDao.updateMagazineById(
        magazineid,
        { status: Status.ARCHIVED },
      );

      if (!deletedMagazine)
        return res.status(404).json({
          success: false,
          message: "Magazine not found or already deleted.",
        });
      return res.status(200).json({
        success: true,
        message: "Magazine Deleted successfully.",
        data: deletedMagazine,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async findMagazineById(req: Request, res: Response) {
    try {
      const id = String(req.params.id);
      const magazines = await MagazinesDao.getMagazineByIdAndIncrementViews(id);

      if (!magazines)
        return res.status(404).json({
          success: false,
          message: "No magazines found.",
        });
      return res.status(200).json({
        success: true,
        message: "Magazines fetched successfully.",
        data: toPublicItemPayload(magazines),
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async updateMagazine(req: Request, res: Response) {
    try {
      const magazineId = String(req.params.id);
      const userId = String(req.user);

      if (!req.body.data) {
        return res
          .status(400)
          .json({ success: false, message: "No data provided" });
      }

      const data = JSON.parse(req.body.data);

      const files = req.files as {
        image?: Express.Multer.File[];
      };

      const image = files?.image?.[0]?.path;

      const magazine = await MagazinesDao.getMagazineById(magazineId);
      if (!magazine) {
        return res
          .status(404)
          .json({ success: false, message: "Magazine not found" });
      }

      if (magazine.uploadedBy.toString() !== userId?.toString()) {
        return res
          .status(403)
          .json({ success: false, message: "You are not authorized" });
      }

      const updatePayload: any = {};
      if (data.title) updatePayload.title = data.title;
      if (data.description) updatePayload.description = data.description;
      if (data.category) updatePayload.category = data.category;
      if (data.content) updatePayload.content = data.content;
      if (data.date) updatePayload.date = data.date;
      if (image) updatePayload.image = image;
      if (data.pdf) updatePayload.pdf = data.pdf;
      if (data.linkedArticles !== undefined) {
        updatePayload.linkedArticles = normalizeLinkedArticleIds(
          data.linkedArticles,
        );
      }

      const updatedMagazine = await MagazinesDao.updateMagazineById(
        magazineId,
        updatePayload,
      );

      if (!updatedMagazine) {
        return res.status(404).json({
          success: false,
          message: "Magazine update failed",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Magazine updated successfully",
        data: updatedMagazine,
      });
    } catch (error) {
      console.log(error);

      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  }
}

export default new MagazineService();
