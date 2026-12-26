
import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import Prediction from "../models/Prediction.js";

// Add a new ball to a match
export const addBall = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      runs = 0,
      extras = 0,
      extraType = "none",
      isWicket = false,
      wicketType = "",
      batsman = "",
      bowler = "",
    } = req.body;

    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    if (match.status === "completed") {
      return res.status(400).json({
        message: "Match is already completed",
      });
    }

    if (
      !Number.isInteger(runs) || runs < 0 ||
      !Number.isInteger(extras) || extras < 0
    ) {
      return res.status(400).json({
        message: "Invalid runs or extras",
      });
    }

    if (!["none", "wide", "no-ball", "bye", "leg-bye"].includes(extraType)) {
      return res.status(400).json({
        message: "Invalid extra type",
      });
    }

    const lastBall = await Ball.findOne({
      matchId: id,
      innings: match.currentInnings,
    }).sort({ sequence: -1 });

    const sequence = lastBall ? lastBall.sequence + 1 : 1;
    const isLegalBall = !["wide", "no-ball"].includes(extraType);

    const over = match.currentOver;
    const ballNumber = match.currentBall + 1;

    // Lock predictions when the first ball of an over starts
    if (match.currentBall === 0) {
      await Prediction.updateMany(
        {
          matchId: id,
          innings: match.currentInnings,
          over,
          status: "pending",
        },
        {
          $set: { status: "locked" },
        }
      );
    }

    const ball = await Ball.create({
      matchId: id,
      innings: match.currentInnings,
      sequence,
      over,
      ball: ballNumber,
      battingTeam: match.battingTeam,
      batsman,
      bowler,
      runs,
      extras,
      extraType,
      isWicket,
      wicketType,
    });

    const battingTeam = match[match.battingTeam];

    battingTeam.score += runs + extras;

    if (isWicket) {
      battingTeam.wickets += 1;
    }

    if (isLegalBall) {
      if (ballNumber === 6) {
        match.currentOver += 1;
        match.currentBall = 0;
      } else {
        match.currentBall = ballNumber;
      }
    }

    match.status = "live";
    await match.save();

    // Calculate prediction points after an over is completed
    if (isLegalBall && ballNumber === 6) {
      const overBalls = await Ball.find({
        matchId: id,
        innings: match.currentInnings,
        over,
      });

      const totalRuns = overBalls.reduce(
        (total, item) => total + item.runs + item.extras,
        0
      );

      let actualBucket;

      if (totalRuns <= 5) {
        actualBucket = "0-5";
      } else if (totalRuns <= 10) {
        actualBucket = "6-10";
      } else {
        actualBucket = "11+";
      }

      const predictions = await Prediction.find({
        matchId: id,
        innings: match.currentInnings,
        over,
        status: "locked",
      });

      for (const prediction of predictions) {
        let points = 0;

        if (prediction.predictedBucket === actualBucket) {
          points = 10;
        } else {
          const adjacentBuckets = {
            "0-5": ["6-10"],
            "6-10": ["0-5", "11+"],
            "11+": ["6-10"],
          };

          if (
            adjacentBuckets[prediction.predictedBucket].includes(actualBucket)
          ) {
            points = 3;
          }
        }

        prediction.actualBucket = actualBucket;
        prediction.points = points;
        prediction.status = "scored";

        await prediction.save();
      }
    }

    const io = req.app.get("io");

    if (io) {
      io.to(`match-${id}`).emit("new-ball", ball);
      io.to(`match-${id}`).emit("score-update", match);
    }

    res.status(201).json({
      message: "Ball added successfully",
      ball,
      match,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get ball history
export const getBalls = async (req, res) => {
  try {
    const { id } = req.params;
    const since = Number(req.query.since || 0);

    const balls = await Ball.find({
      matchId: id,
      sequence: { $gt: since },
    }).sort({ innings: 1, sequence: 1 });

    res.status(200).json({
      count: balls.length,
      balls,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
