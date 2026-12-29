import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";

import {
  applyForJob,
  getMyApplications,
  getJobApplicants,
  getEmployerCandidates,
  viewApplicantCV,
  getApplicantDocuments,
  viewApplicantDocument,
  updateApplicationStatus,
} from "../controllers/applicationController.js";

const router = express.Router();

// All application routes require authentication
router.use(protect);

// JOBSEEKER: Apply for a job
router.post(
  "/jobs/:jobId/apply",
  authorize("jobseeker"),
  applyForJob
);

// JOBSEEKER: View own applications
router.get(
  "/mine",
  authorize("jobseeker"),
  getMyApplications
);

// EMPLOYER: View all applied candidates
router.get(
  "/employer/candidates",
  authorize("employer"),
  getEmployerCandidates
);

// EMPLOYER: View applicants for a particular job
router.get(
  "/jobs/:jobId/applicants",
  authorize("employer"),
  getJobApplicants
);

// EMPLOYER: View applicant CV
router.get(
  "/:applicationId/cv",
  authorize("employer"),
  viewApplicantCV
);

// EMPLOYER: View applicant documents
router.get(
  "/:applicationId/documents",
  authorize("employer"),
  getApplicantDocuments
);

// EMPLOYER: Open applicant document
router.get(
  "/:applicationId/documents/:documentId/file",
  authorize("employer"),
  viewApplicantDocument
);

// EMPLOYER: Update application status
router.patch(
  "/:applicationId/status",
  authorize("employer"),
  updateApplicationStatus
);

export default router;