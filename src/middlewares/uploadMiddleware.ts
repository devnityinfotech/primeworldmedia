// import { v2 as cloudinary } from "cloudinary";
// import { CloudinaryStorage } from "multer-storage-cloudinary";
// import multer from "multer";
// import dotenv from "dotenv";

// dotenv.config();

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
//   api_key: process.env.CLOUDINARY_API_KEY?.trim(),
//   api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
//   secure: true,
// });

// const storage = new CloudinaryStorage({
//   cloudinary: cloudinary,
//   params: async (req, file) => {
//     const isPDF = file.mimetype === 'application/pdf';
//     return {
//       upload_preset: "ml_default", //
//       folder: isPDF ? "magazines/pdfs" : "magazines/images",
//       resource_type: isPDF ? "raw" : "image",
//     };
//   },
// });

// export const uploadMagazineFiles = multer({
//   storage: storage,
//   limits: { fileSize: 50 * 1024 * 1024 },
// }).fields([
//   { name: "image", maxCount: 1 },
//   { name: "pdf", maxCount: 1 },
// ]);

import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
  api_key: process.env.CLOUDINARY_API_KEY?.trim(),
  api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
  secure: true,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const isPDF = file.mimetype === "application/pdf";

    const baseParams = {
      upload_preset: "ml_default",
      folder: isPDF ? "magazines/pdfs" : "magazines/images",
      resource_type: isPDF ? "raw" : "image",
    };

    if (isPDF) {
      return {
        ...baseParams,
        public_id: file.originalname, 
      };
    }

    return baseParams;
  },
});

export const uploadMagazineFiles = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
}).fields([
  { name: "image", maxCount: 1 },
  { name: "pdf", maxCount: 1 },
]);
