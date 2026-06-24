import { v2 as cloudinary } from "cloudinary";
import type { UploadApiOptions, UploadApiResponse } from "cloudinary";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import multer from "multer";
import type { StorageEngine } from "multer";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
  api_key: process.env.CLOUDINARY_API_KEY?.trim(),
  api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
  secure: true,
});

class CloudinaryStorage implements StorageEngine {
  _handleFile(
    _req: Request,
    file: Express.Multer.File,
    cb: (error?: any, info?: Partial<Express.Multer.File>) => void,
  ): void {
    const isPDF = file.mimetype === "application/pdf";
    const cleanName = file.originalname.replace(/\.[^/.]+$/, "");
    const uploadOptions: UploadApiOptions = isPDF
      ? {
          folder: "magazines/pdfs",
          resource_type: "raw",
          public_id: cleanName,
          type: "upload",
          format: "pdf",
        }
      : {
          folder: "magazines/images",
          resource_type: "image",
        };

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result?: UploadApiResponse) => {
        if (error || !result) {
          cb(error || new Error("Cloudinary upload failed"));
          return;
        }

        cb(null, {
          filename: result.public_id,
          path: result.secure_url,
          size: result.bytes,
        });
      },
    );

    file.stream.pipe(uploadStream);
  }

  _removeFile(
    _req: Request,
    _file: Express.Multer.File,
    cb: (error: Error | null) => void,
  ): void {
    cb(null);
  }
}

const storage = new CloudinaryStorage();

const formatUploadError = (err: any) => {
  if (err instanceof multer.MulterError) {
    return err.message;
  }

  return err?.message || "File upload failed";
};

const handleUpload =
  (handler: RequestHandler): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    handler(req, res, (err?: any) => {
      if (!err) {
        next();
        return;
      }

      console.error("Multer/Cloudinary Error:", err);
      res.status(400).json({
        success: false,
        message: "File upload failed",
        error: formatUploadError(err),
      });
    });
  };

const magazineFilesUpload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
}).fields([
  { name: "image", maxCount: 1 },
  //{ name: "pdf", maxCount: 1 },
]);

const newsImageUpload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024, fieldSize: 10 * 1024 * 1024 },
}).fields([{ name: "image", maxCount: 1 }]);

const companyLogoUpload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024, fieldSize: 10 * 1024 * 1024 },
}).fields([{ name: "logo", maxCount: 1 }]);

export const uploadMagazineFiles = handleUpload(magazineFilesUpload);
export const uploadNewsImage = handleUpload(newsImageUpload);
export const uploadCompanyLogo = handleUpload(companyLogoUpload);
