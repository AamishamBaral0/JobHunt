import "dotenv/config";

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import fs from "fs";

// Routes
import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

// Error middleware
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
app.use(express.json());
app.use(cookieParser());

// SPRINT 5: FILE UPLOAD CONFIGURATION
const uploadDir = path.resolve("src/uploads");

// Create uploads directory if it doesn't exist
fs.mkdirSync(uploadDir, { recursive: true });

// Serve uploaded images
app.use("/uploads", express.static(uploadDir));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/profile", profileRoutes);

// SPRINT 5: ADMIN CRUD ROUTES
app.use("/api/admin", adminRoutes);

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