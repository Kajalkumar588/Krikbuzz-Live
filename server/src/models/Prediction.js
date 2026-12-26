
import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    innings: {
      type: Number,
      required: true,
    },

    over: {
      type: Number,
      required: true,
    },

    predictedBucket: {
      type: String,
      enum: ["0-5", "6-10", "11+"],
      required: true,
    },

    actualBucket: {
      type: String,
      enum: ["0-5", "6-10", "11+"],
      default: null,
    },

    points: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["pending", "locked", "scored"],
      default: "pending",
    },
  },
  { timestamps: true }
);

predictionSchema.index(
  { matchId: 1, userId: 1, innings: 1, over: 1 },
  { unique: true }
);

const Prediction = mongoose.model("Prediction", predictionSchema);

export default Prediction;
