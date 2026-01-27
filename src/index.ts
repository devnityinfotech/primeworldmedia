import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import routers from "./routes";
import cors from "cors";

dotenv.config();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI!;

const app = express();

app.use(
  cors({
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());

// --- Health Check Route ---
app.get("/ping", (req, res) => {
  res.status(200).send("Alive");
});

app.use("/api", routers);

// --- Self-Ping Function ---
// Axios ki jagah native fetch use karein
// const keepAlive = () => {
//   setInterval(async () => {
//     try {
//       await fetch("https://theglobalmagazine-backend.onrender.com/ping");
//       console.log("Keep-alive ping sent");
//     } catch (error: unknown) { // TypeScript defaults to unknown
//       if (error instanceof Error) {
//         console.error("Keep-alive fetch failed:", error.message);
//       } else {
//         console.error("An unknown error occurred");
//       }
//     }
//   }, 600000); 
// };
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
