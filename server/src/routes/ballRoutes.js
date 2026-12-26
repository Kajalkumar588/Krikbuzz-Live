
import express from "express";
import { addBall, getBalls } from "../controllers/ballController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin adds a ball
router.post("/:id", protect, adminOnly, addBall);

// Fans can view ball history
router.get("/:id", getBalls);

export default router;
