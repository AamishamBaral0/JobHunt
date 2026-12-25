import jwt from "jsonwebtoken";
import pool from "../config/db.js";

// Check whether the user is authenticated
export const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.token;

    // Support Bearer token authentication
    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token",
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get authenticated user
    const result = await pool.query(
      `SELECT id, name, email, role, created_at, profile_picture
       FROM users
       WHERE id = $1`,
      [decoded.id]
    );

    if (!result.rows[0]) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    req.user = result.rows[0];

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, invalid token",
    });
  }
};

// Restrict access based on user roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    next();
  };
};