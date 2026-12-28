import "dotenv/config";

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import fs from "fs";

// Existing Routes
import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

// Document Management
import documentRoutes from "./routes/documentRoutes.js";

// Job Applications
import applicationRoutes from "./routes/applicationRoutes.js";

// Error Middleware
import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

const app = express();

// CORS Configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Middleware
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Upload Directories
const uploadDir = path.resolve("src/uploads");
const cvDir = path.join(uploadDir, "cvs");
const documentDir = path.join(uploadDir, "documents");

fs.mkdirSync(uploadDir, { recursive: true });
fs.mkdirSync(cvDir, { recursive: true });
fs.mkdirSync(documentDir, { recursive: true });

// Serve profile pictures while keeping CVs and documents private
app.use(
  "/uploads",
  (req, res, next) => {
    const requestedPath = req.path.toLowerCase();

    if (
      requestedPath === "/cvs" ||
      requestedPath.startsWith("/cvs/") ||
      requestedPath === "/documents" ||
      requestedPath.startsWith("/documents/")
    ) {
      return res.status(403).json({
        success: false,
        message: "Private files cannot be accessed directly",
      });
    }

    next();
  },
  express.static(uploadDir, {
    dotfiles: "deny",
    index: false,
  })
);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/applications", applicationRoutes);

// Home Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to JobHunt API",
  });
});

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`JobHunt server running on port ${PORT}`);
});