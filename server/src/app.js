
import chatRoutes from "./routes/chatRoutes.js";
import leaderboardRoutes from "./routes/leaderboardRoutes.js";
import predictionRoutes from "./routes/predictionRoutes.js";
import ballRoutes from "./routes/ballRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import express from "express";
import cors from "cors";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/balls", ballRoutes);
app.use("/api/predictions", predictionRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/chat", chatRoutes);
console.log("AUTH ROUTES REGISTERED");

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok"
  });
});

export default app;
