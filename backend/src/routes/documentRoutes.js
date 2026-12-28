import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import documentUpload from "../middleware/documentUploadMiddleware.js";

import {
  getMyDocuments,
  uploadDocument,
  getDocumentFile,
  deleteDocument,
} from "../controllers/documentController.js";

const router = express.Router();

router.use(protect, authorize("jobseeker"));

router.get("/", getMyDocuments);

router.post(
  "/",
  (req, res, next) => {
    documentUpload.single("document")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next();
    });
  },
  uploadDocument
);

router.get("/:id/file", getDocumentFile);

router.delete("/:id", deleteDocument);

export default router;