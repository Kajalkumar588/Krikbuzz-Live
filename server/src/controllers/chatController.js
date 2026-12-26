
import Chat from "../models/Chat.js";
import { GoogleGenAI } from "@google/genai";

export const sendMessage = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message cannot be empty" });
    }

    if (message.length > 500) {
      return res.status(400).json({ message: "Message cannot exceed 500 characters" });
    }

    if (!process.env.GEMINI_API_KEY) {
       throw new Error("GEMINI_API_KEY is missing from .env");
    }
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const moderation = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Check this cricket fan chat message for abusive, hateful, threatening, sexual, or harmful content. Reply with only ALLOW or BLOCK.

Message: ${message}`,
    });

    const decision = moderation.text?.trim().toUpperCase();

    if (decision !== "ALLOW") {
      return res.status(422).json({
        message: "Message blocked by AI moderation.",
      });
    }

    const chat = await Chat.create({
      matchId,
      userId: req.user.id,
      message: message.trim(),
    });

    const populatedChat = await chat.populate("userId", "name");

    const io = req.app.get("io");
    if (io) {
      io.to(`match-${matchId}`).emit("new-message", populatedChat);
    }

    return res.status(201).json({
      message: "Message sent successfully",
      chat: populatedChat,
    });
  } catch (error) {
    console.error("Chat error:", error.message);
    return res.status(500).json({
      message: "Chat moderation or message sending failed",
    });
  }
};

export const getMessages = async (req, res) => {
  try {
    const chats = await Chat.find({
      matchId: req.params.matchId,
    })
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      count: chats.length,
      chats: chats.reverse(),
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
