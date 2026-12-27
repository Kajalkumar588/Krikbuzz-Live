
import { useEffect, useState } from "react";
import socket from "./socket";

const MATCH_ID = "6b2bf53ad9631aa55d2b5b9f";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function LiveMatch() {
  const [connected, setConnected] = useState(socket.connected);
  const [score, setScore] = useState("Loading...");
  const [battingTeamName, setBattingTeamName] = useState("India");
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
  const [leaderboard, setLeaderboard] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState("6-10");
  const [predictionMessage, setPredictionMessage] = useState("");
  const [submittingPrediction, setSubmittingPrediction] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          matchResponse,
          ballsResponse,
          chatResponse,
          leaderboardResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/api/matches/${MATCH_ID}`),
          fetch(`${API_URL}/api/balls/${MATCH_ID}`),
          fetch(`${API_URL}/api/chat/${MATCH_ID}`),
          fetch(`${API_URL}/api/leaderboard/${MATCH_ID}`),
        ]);

        if (
          !matchResponse.ok ||
          !ballsResponse.ok ||
          !chatResponse.ok ||
          !leaderboardResponse.ok
        ) {
          throw new Error("Unable to load match data");
        }

        const matchData = await matchResponse.json();
        const ballsData = await ballsResponse.json();
        const chatData = await chatResponse.json();
        const leaderboardData = await leaderboardResponse.json();

        setLeaderboard(leaderboardData.leaderboard || []);

        const match = matchData.match;
        const team = match[match.battingTeam];
        setBattingTeamName(team.name);   
        setScore(
          `${team.name}: ${team.score}/${team.wickets} (${match.currentOver}.${match.currentBall} overs)`
        );

        setBalls(ballsData.balls || []);
        setChats(chatData.chats || []);
      } catch (err) {
        setError(err.message);
      }
    };
    const onConnect = async () => {
      setConnected(true);

     // Rejoin match after every connection
      socket.emit("join-match", MATCH_ID);

       // Recover missed balls after reconnect
      try {
       const response = await fetch(`${API_URL}/api/balls/${MATCH_ID}`);

      if (!response.ok) return;

     const data = await response.json();

     setBalls((previous) => {
      const merged = [...previous];

      (data.balls || []).forEach((ball) => {
        if (!merged.some((item) => item._id === ball._id)) {
          merged.push(ball);
        }
      });

       return merged.sort(
        (a, b) => a.innings - b.innings || a.sequence - b.sequence
      );
     });
     } catch (error) {
     console.error("Unable to recover missed balls:", error);
      }
     };
    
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
      setBattingTeamName(team.name);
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

    if (socket.connected) {
     onConnect();
    } else {
    socket.connect();
    }

    loadData();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("new-ball", onNewBall);
      socket.off("score-update", onScoreUpdate);
      socket.off("new-message", onNewMessage);
    };
  }, []);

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
          headers: { Authorization: `Bearer ${data.token}` },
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
          body: JSON.stringify({ predictedBucket: selectedBucket }),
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

  const formatBall = (ball) => {
    if (ball.isWicket) return "WICKET";
    return `${ball.runs} runs`;
  };

  return (
    <div className="krikbuzz-page">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">K</div>
          <div>
            <h1>KRIK<span>BUZZ</span></h1>
            <small>THE LIVE CRICKET CENTRE</small>
          </div>
        </div>

        <div className="connection-status">
          <span className={`status-dot ${connected ? "online" : "offline"}`} />
          {connected ? "LIVE CONNECTION" : "RECONNECTING"}
        </div>
      </header>

      <main className="dashboard">
        <section className="welcome-row">
          <div>
            <p className="eyebrow">MATCH CENTRE / LIVE COVERAGE</p>
            <h2>Today's Match</h2>
            <p className="muted">Follow every ball. Feel every moment.</p>
          </div>

          <span className="live-badge">
            <span className="status-dot online" /> LIVE MATCH
          </span>
        </section>

        <section className="score-card">
          <div className="score-card-top">
            <span>INTERNATIONAL CRICKET</span>
            <span className="live-label">● LIVE</span>
          </div>

          <div className="match-teams">
            <div className="team">
              <div className="team-flag">🇮🇳</div>
              <h3>INDIA</h3>
              <span>IND</span>
            </div>

            <div className="score-middle">
              <p>VS</p>
              <div className="score-number">{score}</div>
              <span className="match-venue">Mumbai · 20 Overs</span>
            </div>

            <div className="team">
              <div className="team-flag">🇦🇺</div>
              <h3>AUSTRALIA</h3>
              <span>AUS</span>
            </div>
          </div>

          {error && <p className="error-message">{error}</p>}

          <div className="score-footer">
            <span>🏏 Real-time score updates</span>
            <span>
              {connected ? "Socket connected" : "Waiting for connection"}
            </span>
          </div>
        </section>

        <div className="content-grid">
          <div className="main-column">
            <section className="panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">BALL BY BALL</p>
                  <h2>Live Commentary</h2>
                </div>
                <span className="count-badge">LATEST {Math.min(balls.length, 10)} BALLS</span>
              </div>

              <div
                 className="ball-list"
                style={{ maxHeight: "420px", overflowY: "auto" }}
                 >
              
                {balls.length === 0 ? (
                  <p className="empty-state">No ball updates yet.</p>
                ) : (
                  [...balls].slice(-10).reverse().map((ball) => (
                    <div className="ball-item" key={ball._id}>
                      <div
                        className={`ball-number ${
                          ball.isWicket ? "wicket" : ""
                        }`}
                      >
                        {ball.over}.{ball.ball}
                      </div>

                      <div className="ball-details">
                        <strong>
                          Over {ball.over}.{ball.ball}
                        </strong>
                        <span>Ball update</span>
                      </div>

                      <span
                        className={`run-badge ${
                          ball.isWicket ? "wicket" : ""
                        }`}
                      >
                        {formatBall(ball)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="panel prediction-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">MAKE YOUR CALL</p>
                  <h2>Over Prediction</h2>
                </div>
                <span className="feature-icon">🎯</span>
              </div>

              <p className="muted">
                How many runs will {battingTeamName} score in the next over?
              </p>

              <div className="prediction-options">
                {["0-5", "6-10", "11+"].map((bucket) => (
                  <button
                    key={bucket}
                    type="button"
                    className={`prediction-option ${
                      selectedBucket === bucket ? "selected" : ""
                    }`}
                    onClick={() => setSelectedBucket(bucket)}
                  >
                    <strong>{bucket}</strong>
                    <span>RUNS</span>
                  </button>
                ))}
              </div>

              <button
                className="primary-button"
                onClick={handlePrediction}
                disabled={!token || submittingPrediction}
              >
                {submittingPrediction
                  ? "SUBMITTING..."
                  : "SUBMIT PREDICTION →"}
              </button>

              {predictionMessage && (
                <p className="feedback-message">{predictionMessage}</p>
              )}

              <div className="prediction-history">
                <h3>My Predictions</h3>

                {predictions.length === 0 ? (
                  <p className="empty-state">
                    No predictions submitted yet.
                  </p>
                ) : (
                  predictions.map((prediction) => (
                    <div className="history-item" key={prediction._id}>
                      <span>Over {prediction.over + 1}</span>
                      <strong>{prediction.predictedBucket} runs</strong>
                      <span className="pending-badge">
                        {prediction.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          <aside className="side-column">
            <section className="panel leaderboard-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">TOP FANS</p>
                  <h2>🏆 Leaderboard</h2>
                </div>

                <span className="count-badge">
                  {leaderboard.length} PLAYERS
                </span>
              </div>

              {leaderboard.length === 0 ? (
                <p className="empty-state">
                  No leaderboard entries yet.
                </p>
              ) : (
                <div className="leaderboard-list">
                  {leaderboard.map((player, index) => (
                    <div
                      className="leaderboard-item"
                      key={player.userId || index}
                    >
                      <span className="leaderboard-rank">
                        {index === 0
                          ? "🥇"
                          : index === 1
                          ? "🥈"
                          : index === 2
                          ? "🥉"
                          : `#${index + 1}`}
                      </span>

                      <div className="leaderboard-player">
                        <strong>{player.name}</strong>
                        <span>
                          {player.predictionsCount} predictions
                        </span>
                      </div>

                      <strong className="leaderboard-points">
                        {player.totalPoints} pts
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="panel login-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">FAN ACCOUNT</p>
                  <h2>Welcome, Fan!</h2>
                </div>
                <span className="feature-icon">🔐</span>
              </div>

              {token ? (
                <div className="logged-in">
                  <div className="success-icon">✓</div>
                  <strong>You are logged in!</strong>
                  <p className="muted">
                    You can send chat messages and predictions.
                  </p>
                </div>
              ) : (
                <form className="login-form" onSubmit={handleLogin}>
                  <label>Email address</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />

                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button className="primary-button" type="submit">
                    LOGIN TO ACCOUNT →
                  </button>
                </form>
              )}

              {loginMessage && (
                <p className="feedback-message">{loginMessage}</p>
              )}
            </section>

            <section className="panel chat-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">FAN COMMUNITY</p>
                  <h2>Live Fan Chat</h2>
                </div>
                <span className="chat-online">● LIVE</span>
              </div>

              <div className="chat-messages">
                {chats.length === 0 ? (
                  <p className="empty-state">
                    No messages yet. Start the conversation!
                  </p>
                ) : (
                  chats.map((chat) => (
                    <div className="chat-message" key={chat._id}>
                      <div className="avatar">
                        {(chat.userId?.name || "F")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="chat-bubble">
                        <strong>{chat.userId?.name || "Fan"}</strong>
                        <p>{chat.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form className="chat-form" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  placeholder={
                    token ? "Write your message..." : "Login to join chat"
                  }
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={500}
                  disabled={!token || sending}
                />

                <button
                  type="submit"
                  disabled={!token || sending}
                  aria-label="Send message"
                >
                  ➤
                </button>
              </form>

              {!token && (
                <p className="chat-hint">
                  Please login to participate in fan chat.
                </p>
              )}
            </section>
          </aside>
        </div>

        <footer className="footer">
          <div className="brand footer-brand">
            <div className="brand-icon">K</div>
            <h3>KRIK<span>BUZZ</span></h3>
          </div>

          <p>Built for cricket fans, powered by technology.</p>
          <span>© 2026 Krikbuzz Live</span>
        </footer>
      </main>
    </div>
  );
}

export default LiveMatch;

