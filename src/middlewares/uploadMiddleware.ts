import multer from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";

const ensureDir = (dir: string) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const storage = multer.diskStorage({
  destination: (req: Request, file, cb) => {
    let uploadPath = "uploads/files";

    if (file.mimetype.startsWith("image/")) {
      uploadPath = "uploads/images";
    } else if (file.mimetype === "application/pdf") {
      uploadPath = "uploads/pdfs";
    }

    ensureDir(uploadPath);
    cb(null, uploadPath);
  },

  filename: (req: Request, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      `${file.fieldname}-${uniqueName}${path.extname(file.originalname)}`
    );
  },
});

const fileFilter: multer.Options["fileFilter"] = (req, file, cb) => {
  if (
    file.mimetype.startsWith("image/") ||
    file.mimetype === "application/pdf"
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only images and PDFs are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

export const uploadMagazineFiles = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "pdf", maxCount: 1 },
  { name: "data" },
]);

export const uploadSingleImage = upload.single("image");
export const uploadSinglePdf = upload.single("pdf");
