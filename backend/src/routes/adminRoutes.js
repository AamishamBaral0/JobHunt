import express from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  createUser,
  getAllUsers,
  updateUser,
  deleteUser,
} from "../controllers/adminController.js";

const router = express.Router();

// All routes below require an authenticated admin
router.use(protect);
router.use(authorize("admin"));

// CREATE: Admin creates a new user
router.post("/users", createUser);

// READ: Admin views all users
router.get("/users", getAllUsers);

// UPDATE: Admin edits a user
router.put("/users/:id", updateUser);

// DELETE: Admin removes a user
router.delete("/users/:id", deleteUser);

export default router;