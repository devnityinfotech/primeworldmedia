import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import routers from "./routes";
import path from "path";
import fs from "fs";
import cors from "cors";

dotenv.config();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI!;

const app = express();

// app.use(
//   cors({
//     origin: [
//       "http://localhost:3000",
//       "https://thegloabalmagazines.netlify.app"
//     ],
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   })
// );

app.use(
  cors({
    origin: "*", // Testing ke liye temporary sab allow karein
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);


app.use(express.json());

const rootPath = process.cwd();


["uploads", "uploads/images", "uploads/files", "uploads/pdfs"].forEach((dir) => {
  const fullPath = path.join(rootPath, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

app.use("/uploads", express.static(path.join(rootPath, "uploads")));

app.use("/api", routers);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Database connection successful");
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed", err);
    process.exit(1);
  });
