
import express from "express";

import {
  createMatch,
  getMatches,
  getMatchById,
  updateMatch,
} from "../controllers/matchController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all matches
router.get("/", getMatches);

// Get one match
router.get("/:id", getMatchById);

// Create match (Admin only)
router.post("/", protect, adminOnly, createMatch);

// Update match (Admin only)
router.put("/:id", protect, adminOnly, updateMatch);

export default router;
