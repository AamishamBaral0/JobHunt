import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  getProfile,
  updateProfile,
} from "../controllers/profileController.js";

const router = express.Router();

// All profile routes require authentication
router.use(protect);

// READ: Get logged-in user's profile
router.get("/", getProfile);

// UPDATE: Edit logged-in user's profile
router.put("/", updateProfile);

// Account deletion is intentionally not enabled yet.
// We must check related jobs and applications first.

export default router;