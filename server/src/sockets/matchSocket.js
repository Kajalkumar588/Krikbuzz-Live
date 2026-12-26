
const registerMatchSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("Fan connected:", socket.id);

    socket.on("join-match", (matchId) => {
      if (!matchId) return;

      socket.join(`match-${matchId}`);

      socket.emit("joined-match", {
        message: "Successfully joined match",
        matchId,
      });

      console.log(`Socket ${socket.id} joined match ${matchId}`);
    });

    socket.on("leave-match", (matchId) => {
      if (!matchId) return;

      socket.leave(`match-${matchId}`);
      console.log(`Socket ${socket.id} left match ${matchId}`);
    });

    socket.on("disconnect", () => {
      console.log("Fan disconnected:", socket.id);
    });
  });
};

export default registerMatchSocket;
