
import { useEffect, useState } from "react";
import socket from "./socket";

const MATCH_ID = "6b2bf53ad9631aa55d2b5b9f";
const API_URL = "http://localhost:5000";

function LiveMatch() {
  const [connected, setConnected] = useState(socket.connected);
  const [score, setScore] = useState("Loading...");
  const [balls, setBalls] = useState([]);
  const [chats, setChats] = useState([]);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [loginMessage, setLoginMessage] = useState("");

  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const [predictions, setPredictions] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState("6-10");
  const [predictionMessage, setPredictionMessage] = useState("");
  const [submittingPrediction, setSubmittingPrediction] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [matchResponse, ballsResponse, chatResponse] =
          await Promise.all([
            fetch(`${API_URL}/api/matches/${MATCH_ID}`),
            fetch(`${API_URL}/api/balls/${MATCH_ID}`),
            fetch(`${API_URL}/api/chat/${MATCH_ID}`),
          ]);

        if (!matchResponse.ok || !ballsResponse.ok || !chatResponse.ok) {
          throw new Error("Unable to load match data");
        }

        const matchData = await matchResponse.json();
        const ballsData = await ballsResponse.json();
        const chatData = await chatResponse.json();

        const match = matchData.match;
        const team = match[match.battingTeam];

        setScore(
          `${team.name}: ${team.score}/${team.wickets} (${match.currentOver}.${match.currentBall} overs)`
        );

        setBalls(ballsData.balls || []);
        setChats(chatData.chats || []);
      } catch (err) {
        setError(err.message);
      }
    };

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onNewBall = (ball) => {
      setBalls((previous) => {
        if (previous.some((item) => item._id === ball._id)) {
          return previous;
        }
        return [...previous, ball];
      });
    };

    const onScoreUpdate = (match) => {
      const team = match[match.battingTeam];
      setScore(
        `${team.name}: ${team.score}/${team.wickets} (${match.currentOver}.${match.currentBall} overs)`
      );
    };

    const onNewMessage = (chat) => {
      setChats((previous) => {
        if (previous.some((item) => item._id === chat._id)) {
          return previous;
        }
        return [...previous, chat];
      });
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("new-ball", onNewBall);
    socket.on("score-update", onScoreUpdate);
    socket.on("new-message", onNewMessage);

    socket.emit("join-match", MATCH_ID);
    loadData();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("new-ball", onNewBall);
      socket.off("score-update", onScoreUpdate);
      socket.off("new-message", onNewMessage);
    };
  }, []);

  // Login and load predictions
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginMessage("");

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      setToken(data.token);

      const predictionResponse = await fetch(
        `${API_URL}/api/predictions/${MATCH_ID}`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      if (predictionResponse.ok) {
        const predictionData = await predictionResponse.json();
        setPredictions(predictionData.predictions || []);
      }

      setLoginMessage("Login successful!");
      setPassword("");
    } catch (err) {
      setLoginMessage(err.message);
    }
  };

  // Submit prediction
  const handlePrediction = async () => {
    if (!token) {
      setPredictionMessage("Please login first.");
      return;
    }

    setSubmittingPrediction(true);
    setPredictionMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/predictions/${MATCH_ID}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            predictedBucket: selectedBucket,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Prediction failed");
      }

      const newPrediction = data.prediction || data;

      setPredictions((previous) => {
        if (
          newPrediction._id &&
          previous.some((item) => item._id === newPrediction._id)
        ) {
          return previous;
        }
        return [...previous, newPrediction];
      });

      setPredictionMessage(
        data.message || "Prediction submitted successfully!"
      );
    } catch (err) {
      setPredictionMessage(err.message);
    } finally {
      setSubmittingPrediction(false);
    }
  };

  // Send chat message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!token) {
      setLoginMessage("Please login before sending a message.");
      return;
    }

    if (!message.trim()) return;

    setSending(true);

    try {
      const response = await fetch(`${API_URL}/api/chat/${MATCH_ID}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send message");
      }

      setChats((previous) => {
        if (previous.some((item) => item._id === data.chat._id)) {
          return previous;
        }
        return [...previous, data.chat];
      });

      setMessage("");
      setLoginMessage("");
    } catch (err) {
      setLoginMessage(err.message);
    } finally {
      setSending(false);
    }
  };

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#f1f5f9",
      padding: "24px",
      fontFamily: "Arial, sans-serif",
      color: "#172033",
    },
    container: {
      maxWidth: "1000px",
      margin: "auto",
    },
    card: {
      background: "white",
      padding: "20px",
      borderRadius: "14px",
      marginBottom: "20px",
      boxShadow: "0 3px 12px rgba(0,0,0,0.06)",
    },
    input: {
      width: "100%",
      padding: "12px",
      border: "1px solid #cbd5e1",
      borderRadius: "8px",
      boxSizing: "border-box",
      marginBottom: "10px",
      fontSize: "15px",
    },
    button: {
      background: "#0f766e",
      color: "white",
      border: "none",
      borderRadius: "8px",
      padding: "12px 18px",
      cursor: "pointer",
      fontWeight: "bold",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={{ color: "#0f766e" }}>🏏 Krikbuzz Live</h1>

        <p>
          Connection:{" "}
          <strong style={{ color: connected ? "green" : "red" }}>
            {connected ? "Connected" : "Disconnected"}
          </strong>
        </p>

        <div style={styles.card}>
          <h2>🇮🇳 India vs Australia 🇦🇺</h2>
          <h1 style={{ color: "#0f766e" }}>{score}</h1>
          {error && <p style={{ color: "red" }}>{error}</p>}
        </div>

        <div style={styles.card}>
          <h2>🏏 Live Ball Updates</h2>
          {balls.length === 0 ? (
            <p>No ball updates yet.</p>
          ) : (
            balls.map((ball) => (
              <p key={ball._id}>
                Over {ball.over}.{ball.ball} - {ball.runs} runs
                {ball.isWicket ? " - WICKET!" : ""}
              </p>
            ))
          )}
        </div>

        {/* Prediction section */}
        <div style={styles.card}>
          <h2>🎯 Over Prediction</h2>
          <p>Predict the total runs in the next over.</p>

          {["0-5", "6-10", "11+"].map((bucket) => (
            <button
              key={bucket}
              type="button"
              onClick={() => setSelectedBucket(bucket)}
              style={{
                ...styles.button,
                marginRight: "10px",
                marginBottom: "10px",
                background:
                  selectedBucket === bucket ? "#0f766e" : "#64748b",
              }}
            >
              {bucket} Runs
            </button>
          ))}

          <br />

          <button
            style={{
              ...styles.button,
              opacity: !token || submittingPrediction ? 0.6 : 1,
            }}
            onClick={handlePrediction}
            disabled={!token || submittingPrediction}
          >
            {submittingPrediction ? "Submitting..." : "Submit Prediction"}
          </button>

          {predictionMessage && <p>{predictionMessage}</p>}

          <h3>My Predictions</h3>

          {predictions.length === 0 ? (
            <p>No predictions submitted yet.</p>
          ) : (
            predictions.map((prediction) => (
              <p key={prediction._id}>
                Over {prediction.over + 1}: {prediction.predictedBucket} runs
                {" — "}
                {prediction.status}
              </p>
            ))
          )}
        </div>

        <div style={styles.card}>
          <h2>🔐 Fan Login</h2>

          {token ? (
            <p style={{ color: "green" }}>
              You are logged in. You can send chat messages and predictions.
            </p>
          ) : (
            <form onSubmit={handleLogin}>
              <input
                style={styles.input}
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                style={styles.input}
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button style={styles.button} type="submit">
                Login
              </button>
            </form>
          )}

          {loginMessage && <p>{loginMessage}</p>}
        </div>

        <div style={styles.card}>
          <h2>💬 Live Fan Chat</h2>

          <div
            style={{
              background: "#f8fafc",
              borderRadius: "10px",
              padding: "12px",
              minHeight: "160px",
              maxHeight: "300px",
              overflowY: "auto",
              marginBottom: "15px",
            }}
          >
            {chats.length === 0 ? (
              <p>No messages yet. Be the first to chat!</p>
            ) : (
              chats.map((chat) => (
                <div
                  key={chat._id}
                  style={{
                    padding: "9px",
                    marginBottom: "8px",
                    background: "white",
                    borderRadius: "8px",
                  }}
                >
                  <strong>{chat.userId?.name || "Fan"}</strong>
                  <p style={{ margin: "5px 0" }}>{chat.message}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSendMessage}>
            <input
              style={styles.input}
              type="text"
              placeholder="Write your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
              disabled={!token || sending}
            />

            <button
              style={{
                ...styles.button,
                opacity: !token || sending ? 0.6 : 1,
              }}
              type="submit"
              disabled={!token || sending}
            >
              {sending ? "Sending..." : "Send Message"}
            </button>
          </form>

          {!token && (
            <p style={{ color: "#64748b" }}>
              Please login to participate in fan chat.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default LiveMatch;

