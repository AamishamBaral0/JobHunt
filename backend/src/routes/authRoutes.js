import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import cvUpload from "../middleware/cvUploadMiddleware.js";
import fs from "fs/promises";
import path from "path";

const router = express.Router();

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role = "jobseeker" } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!["jobseeker", "employer"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, profile_picture`,
      [name.trim(), email.trim().toLowerCase(), hashed, role]
    );

    res.status(201).json({
      success: true,
      message: "Registered successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    if (error.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email.trim().toLowerCase()]
    );

    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, cookieOptions);

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile_picture: user.profile_picture,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// LOGOUT
router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

// GET CURRENT USER
router.get("/me", protect, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role, created_at,
              profile_picture, cv_file
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user: result.rows[0],
    });
  } catch (error) {
    console.error("GET PROFILE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
});

// PROFILE PICTURE UPLOAD
router.post(
  "/upload-profile-picture",
  protect,
  (req, res, next) => {
    upload.single("profile_picture")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next();
    });
  },
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile picture",
      });
    }

    try {
      const profilePicture = `/uploads/${req.file.filename}`;

      const result = await pool.query(
        `UPDATE users
         SET profile_picture = $1
         WHERE id = $2
         RETURNING id, name, email, role, profile_picture`,
        [profilePicture, req.user.id]
      );

      if (!result.rows.length) {
        await fs.unlink(req.file.path).catch(() => {});

        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Profile picture uploaded successfully",
        user: result.rows[0],
      });
    } catch (error) {
      console.error("PROFILE UPLOAD ERROR:", error);

      await fs.unlink(req.file.path).catch(() => {});

      res.status(500).json({
        success: false,
        message: "Failed to upload profile picture",
      });
    }
  }
);

// CV UPLOAD: JOBSEEKERS ONLY
router.post(
  "/upload-cv",
  protect,
  authorize("jobseeker"),
  (req, res, next) => {
    cvUpload.single("cv_file")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next();
    });
  },
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF CV",
      });
    }

    try {
      // Check the PDF file signature
      const fileHandle = await fs.open(req.file.path, "r");
      const header = Buffer.alloc(5);

      try {
        await fileHandle.read(header, 0, 5, 0);
      } finally {
        await fileHandle.close();
      }

      if (header.toString() !== "%PDF-") {
        await fs.unlink(req.file.path);

        return res.status(400).json({
          success: false,
          message: "Invalid PDF file",
        });
      }

      const cvPath = `/uploads/cvs/${req.file.filename}`;

      const result = await pool.query(
        `UPDATE users
         SET cv_file = $1
         WHERE id = $2
         RETURNING id, name, email, role, cv_file`,
        [cvPath, req.user.id]
      );

      if (!result.rows.length) {
        await fs.unlink(req.file.path).catch(() => {});

        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "CV uploaded successfully",
        user: result.rows[0],
      });
    } catch (error) {
      console.error("CV UPLOAD ERROR:", error);

      await fs.unlink(req.file.path).catch(() => {});

      res.status(500).json({
        success: false,
        message: "Failed to upload CV",
      });
    }
  }
);

// VIEW OWN CV: AUTHENTICATED JOBSEEKERS ONLY
router.get(
  "/my-cv",
  protect,
  authorize("jobseeker"),
  async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT cv_file FROM users WHERE id = $1",
        [req.user.id]
      );

      const cvFile = result.rows[0]?.cv_file;

      if (!cvFile) {
        return res.status(404).json({
          success: false,
          message: "No CV uploaded",
        });
      }

      // Only use the generated filename, never a user-provided path.
      const filename = path.basename(cvFile);

      const filePath = path.resolve(
        "src/uploads/cvs",
        filename
      );

      res.setHeader("Cache-Control", "private, no-store");
      res.setHeader("Content-Disposition", "inline");

      res.sendFile(filePath, (error) => {
        if (error && !res.headersSent) {
          res.status(error.status || 500).json({
            success: false,
            message: "Unable to open CV",
          });
        }
      });
    } catch (error) {
      console.error("VIEW CV ERROR:", error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve CV",
      });
    }
  }
);

export default router;