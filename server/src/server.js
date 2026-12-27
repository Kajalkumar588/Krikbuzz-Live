import { startBallSimulator } from "./simulator/ballSimulator.js";
import registerMatchSocket from "./sockets/matchSocket.js";
import dotenv from "dotenv";
dotenv.config();

import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.set("io", io);
registerMatchSocket(io);

const startServer = async () => {
  try {
    await connectDB();
    startBallSimulator(io); 
    httpServer.listen(PORT, () => {
      console.log(`Krikbuzz server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

