
import express from "express";

import {
  createPrediction,
  getMyPredictions,
} from "../controllers/predictionController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/:id", protect, createPrediction);
router.get("/:id", protect, getMyPredictions);

export default router;
