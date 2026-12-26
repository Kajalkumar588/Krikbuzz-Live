
import Match from "../models/Match.js";
import Prediction from "../models/Prediction.js";

export const createPrediction = async (req, res) => {
  try {
    const { id: matchId } = req.params;
    const { predictedBucket } = req.body;

    const allowedBuckets = ["0-5", "6-10", "11+"];

    if (!allowedBuckets.includes(predictedBucket)) {
      return res.status(400).json({
        message: "Choose 0-5, 6-10, or 11+",
      });
    }

    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    if (match.status === "completed") {
      return res.status(400).json({
        message: "Match is already completed",
      });
    }

    // If an over has started, predict the next over.
    const targetOver =
      match.currentBall > 0
        ? match.currentOver + 1
        : match.currentOver;

    const prediction = await Prediction.create({
      matchId,
      userId: req.user.id,
      innings: match.currentInnings,
      over: targetOver,
      predictedBucket,
      status: "pending",
    });

    res.status(201).json({
      message: "Prediction submitted successfully",
      prediction,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already predicted this over",
      });
    }

    res.status(500).json({ message: error.message });
  }
};

// Get logged-in user's predictions for a match
export const getMyPredictions = async (req, res) => {
  try {
    const predictions = await Prediction.find({
      matchId: req.params.id,
      userId: req.user.id,
    }).sort({ innings: 1, over: 1 });

    res.status(200).json({
      count: predictions.length,
      predictions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
