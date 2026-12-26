
import express from "express";
import rateLimit from "express-rate-limit";

import {
  sendMessage,
  getMessages,
} from "../controllers/chatController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

const chatLimiter = rateLimit({
  windowMs: 10 * 1000,
  max: 5,
  message: {
    message: "Too many messages. Please wait 10 seconds.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.get("/:matchId", getMessages);
router.post("/:matchId", protect, chatLimiter, sendMessage);

export default router;
