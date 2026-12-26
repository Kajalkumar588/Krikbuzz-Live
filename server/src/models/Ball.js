
import mongoose from "mongoose";

const ballSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
      index: true,
    },

    innings: {
      type: Number,
      required: true,
    },

    sequence: {
      type: Number,
      required: true,
    },

    over: {
      type: Number,
      required: true,
    },

    ball: {
      type: Number,
      required: true,
    },

    battingTeam: {
      type: String,
      enum: ["teamA", "teamB"],
      required: true,
    },

    batsman: String,
    bowler: String,

    runs: {
      type: Number,
      default: 0,
    },

    extras: {
      type: Number,
      default: 0,
    },

    extraType: {
      type: String,
      enum: ["none", "wide", "no-ball", "bye", "leg-bye"],
      default: "none",
    },

    isWicket: {
      type: Boolean,
      default: false,
    },

    wicketType: String,

    commentary: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

ballSchema.index(
  { matchId: 1, innings: 1, sequence: 1 },
  { unique: true }
);

const Ball = mongoose.model("Ball", ballSchema);

export default Ball;
