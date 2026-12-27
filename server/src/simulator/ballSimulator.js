
import Match from "../models/Match.js";
import { addBall } from "../controllers/ballController.js";

let simulatorTimer = null;
let isProcessing = false;

export const startBallSimulator = (io) => {
  if (simulatorTimer) return;

  console.log("Ball simulator started");

  simulatorTimer = setInterval(async () => {
    if (isProcessing) return;

    isProcessing = true;

    try {
      let match = await Match.findOne({ status: "live" })
        .sort({ updatedAt: -1 });

      if (!match) {
        match = await Match.findOne({ status: "completed" })
          .sort({ updatedAt: -1 });
      }

      if (!match) return;

      const battingTeam = match[match.battingTeam];

      // Start the next innings after completion
      if (
        match.status === "completed" ||
        match.currentOver >= match.overs ||
        battingTeam.wickets >= 10
      ) {
        const nextTeam =
          match.battingTeam === "teamA" ? "teamB" : "teamA";

        match.battingTeam = nextTeam;
        match.currentInnings += 1;
        match.currentOver = 0;
        match.currentBall = 0;

        match[nextTeam].score = 0;
        match[nextTeam].wickets = 0;

        match.status = "live";

        await match.save();

        console.log(
          `New innings ${match.currentInnings} started`
        );

        return;
      }

      const outcomes = [0, 0, 1, 1, 1, 2, 2, 3, 4, 4, 6];

      const runs =
        outcomes[Math.floor(Math.random() * outcomes.length)];

      const isWicket = Math.random() < 0.04;

      const req = {
        params: { id: match._id.toString() },
        body: {
          runs: isWicket ? 0 : runs,
          extras: 0,
          extraType: "none",
          isWicket,
          wicketType: isWicket ? "bowled" : "",
          batsman: "Demo Batsman",
          bowler: "Demo Bowler",
        },
        app: {
          get: (key) => key === "io" ? io : undefined,
        },
      };

      const res = {
        status() {
          return this;
        },
        json(data) {
          if (data.message === "Ball added successfully") {
            console.log(
              "Ball generated:",
              data.ball.sequence
            );
          } else {
            console.log("Simulator response:", data.message);
          }
        },
      };

      await addBall(req, res);

    } catch (error) {
      console.error("Simulator error:", error.message);

    } finally {
      isProcessing = false;
    }
  }, 3000);
};
