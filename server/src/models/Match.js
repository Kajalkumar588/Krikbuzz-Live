
import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    teamA: {
      name: { type: String, required: true },
      shortName: { type: String, required: true },
      score: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
    },

    teamB: {
      name: { type: String, required: true },
      shortName: { type: String, required: true },
      score: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
    },

    status: {
      type: String,
      enum: ["upcoming", "live", "completed"],
      default: "upcoming",
    },

    currentInnings: {
      type: Number,
      default: 1,
    },

    overs: {
      type: Number,
      default: 20,
    },

    currentOver: {
      type: Number,
      default: 0,
    },

    currentBall: {
      type: Number,
      default: 0,
    },

    battingTeam: {
      type: String,
      enum: ["teamA", "teamB"],
      default: "teamA",
    },

    tossWinner: String,
    tossDecision: String,
    venue: String,
    matchDate: Date,
    winner: String,
  },
  { timestamps: true }
);

const Match = mongoose.model("Match", matchSchema);

export default Match;
