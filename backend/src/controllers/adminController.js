import bcrypt from "bcryptjs";
import pool from "../config/db.js";

// CREATE USER (ADMIN ONLY)
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (!["jobseeker", "employer"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const hashed = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, profile_picture`,
      [name.trim(), email.trim().toLowerCase(), hashed, role]
    );

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("ADMIN CREATE ERROR:", error);

    if (error.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create user",
    });
  }
};

// READ ALL USERS (ADMIN ONLY)
export const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role, created_at, profile_picture
       FROM users
       ORDER BY id DESC`
    );

    res.status(200).json({
      success: true,
      users: result.rows,
    });
  } catch (error) {
    console.error("ADMIN READ ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

// UPDATE USER (ADMIN ONLY)
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    if (!["jobseeker", "employer"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET name = $1, email = $2, role = $3
       WHERE id = $4 AND role <> 'admin'
       RETURNING id, name, email, role, created_at, profile_picture`,
      [name.trim(), email.trim().toLowerCase(), role, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "User not found or cannot edit admin",
      });
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("ADMIN UPDATE ERROR:", error);

    if (error.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};

// DELETE USER (ADMIN ONLY)
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM users
       WHERE id = $1 AND role <> 'admin'
       RETURNING id`,
      [id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "User not found or cannot delete admin",
      });
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("ADMIN DELETE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete user. Related records may exist.",
    });
  }
};