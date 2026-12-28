import pool from "../config/db.js";
import fs from "fs/promises";
import path from "path";

// Get all documents belonging to the logged-in user
export const getMyDocuments = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, document_type, created_at
       FROM user_documents
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      documents: result.rows,
    });
  } catch (error) {
    console.error("GET DOCUMENTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve documents",
    });
  }
};

// Upload certificate or achievement
export const uploadDocument = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please select a document",
    });
  }

  try {
    const title = String(req.body.title || "").trim();
    const documentType = String(req.body.document_type || "").trim();

    if (!title || !["certificate", "achievement"].includes(documentType)) {
      await fs.unlink(req.file.path).catch(() => {});

      return res.status(400).json({
        success: false,
        message: "Valid title and document type are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO user_documents
       (user_id, title, document_type, file_path)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, document_type, created_at`,
      [
        req.user.id,
        title,
        documentType,
        req.file.filename,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Document uploaded successfully",
      document: result.rows[0],
    });
  } catch (error) {
    console.error("UPLOAD DOCUMENT ERROR:", error);

    await fs.unlink(req.file.path).catch(() => {});

    res.status(500).json({
      success: false,
      message: "Failed to upload document",
    });
  }
};

// View or download a document securely
export const getDocumentFile = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT file_path
       FROM user_documents
       WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const filename = path.basename(result.rows[0].file_path);

    const filePath = path.resolve(
      "src/uploads/documents",
      filename
    );

    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");

    if (req.query.download === "true") {
      return res.download(filePath, filename);
    }

    return res.sendFile(filePath);
  } catch (error) {
    console.error("GET DOCUMENT FILE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve document",
    });
  }
};

// Delete a document
export const deleteDocument = async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM user_documents
       WHERE id = $1 AND user_id = $2
       RETURNING file_path`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const filename = path.basename(result.rows[0].file_path);

    const filePath = path.resolve(
      "src/uploads/documents",
      filename
    );

    await fs.unlink(filePath).catch((error) => {
      if (error.code !== "ENOENT") {
        console.error("FILE DELETE ERROR:", error);
      }
    });

    res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    console.error("DELETE DOCUMENT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete document",
    });
  }
};