import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getJobs, getMyJobs, getJob, createJob, updateJob, deleteJob,
} from "../controllers/jobController.js";

const router = express.Router();

router.get("/", getJobs);
router.get("/mine", protect, authorize("employer"), getMyJobs);
router.get("/:id", getJob);
router.post("/", protect, authorize("employer"), createJob);
router.put("/:id", protect, authorize("employer", "admin"), updateJob);
router.delete("/:id", protect, authorize("employer", "admin"), deleteJob);

export default router;