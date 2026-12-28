import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  getProfile,
  updateProfile,
} from "../controllers/profileController.js";

const router = express.Router();

// All profile routes require authentication
router.use(protect);

// GET: Logged-in user's profile
router.get("/", getProfile);

// PUT: Update logged-in user's profile
router.put("/", updateProfile);

// Document features to be connected:
// 1. Upload CV
// 2. View uploaded CV
// 3. Upload certificates
// 4. View certificates
// 5. Add achievements
// 6. View achievements
// 7. Delete documents

// Account deletion is intentionally disabled
// until related jobs and applications are checked.

export default router;