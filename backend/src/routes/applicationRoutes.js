import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";

import {
  applyForJob,
  getMyApplications,
  getJobApplicants,
  viewApplicantCV,
  getApplicantDocuments,
  viewApplicantDocument,
  updateApplicationStatus,
} from "../controllers/applicationController.js";

const router = express.Router();

router.use(protect);

router.post("/jobs/:jobId/apply", authorize("jobseeker"), applyForJob);

router.get("/mine", authorize("jobseeker"), getMyApplications);

router.get("/jobs/:jobId/applicants", authorize("employer"), getJobApplicants);

router.get(
  "/:applicationId/cv",
  authorize("employer"),
  viewApplicantCV
);

router.get(
  "/:applicationId/documents",
  authorize("employer"),
  getApplicantDocuments
);

router.get(
  "/:applicationId/documents/:documentId/file",
  authorize("employer"),
  viewApplicantDocument
);

router.patch(
  "/:applicationId/status",
  authorize("employer"),
  updateApplicationStatus
);

export default router;