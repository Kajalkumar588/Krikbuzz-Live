# 🏏 Krikbuzz Live

### The Live Cricket Centre

Krikbuzz Live is a full-stack cricket match centre built using React, Node.js, Express, MongoDB and Socket.IO.

It provides a simulated live scoreboard, ball-by-ball commentary, fan predictions, a leaderboard and Gemini-powered AI fan chat.

## Features

- Live match scoreboard with Socket.IO connection.
- Ball-by-ball commentary.
- User registration and login.
- Over predictions with duplicate prevention.
- Fan leaderboard.
- Live fan chat.
- Gemini API integration for AI-powered chat.
- MongoDB database for persistent data.

**Note:** The current match uses simulated/demo data and is not connected to an external live cricket data provider.

## Tech Stack

- Frontend: React, Vite, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Real-time: Socket.IO
- AI: Google Gemini API
- Authentication: JWT, bcryptjs

## Project Structure

```text
Krikbuzz-Live/
├── client/
│   └── src/
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── simulator/
│   │   ├── sockets/
│   │   └── utils/
│   └── .env.example
├── README.md
└── ARCHITECTURE.md
```

## Local Setup

### 1. Clone Repository

```bash
git clone https://github.com/Kajalkumar588/Krikbuzz-Live.git
cd Krikbuzz-Live
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```

Start backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start frontend:

```bash
npm run dev
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/matches/` | Get matches |
| GET | `/api/matches/:id` | Match details |
| POST | `/api/matches/` | Create match |
| PUT | `/api/matches/:id` | Update match |
| GET | `/api/balls/:id` | Get ball updates |
| POST | `/api/balls/:id` | Add ball update |
| POST | `/api/predictions/:id` | Submit prediction |
| GET | `/api/predictions/:id` | Get predictions |
| GET | `/api/leaderboard/:matchId` | Get leaderboard |
| GET | `/api/chat/:matchId` | Get chat messages |
| POST | `/api/chat/:matchId` | Send chat message |

## AI Usage

Google Gemini API is integrated into the fan chat experience for AI-powered responses. The API key is configured on the backend and is not exposed in the frontend.

## Manual Testing

The following features were manually tested on the deployed application:

- Backend health and MongoDB connection.
- Frontend and backend connectivity.
- Socket.IO connection.
- User login.
- Scoreboard and ball updates.
- Prediction submission and duplicate prevention.
- Leaderboard display.
- Fan chat message submission.

## Deployment

- GitHub: https://github.com/Kajalkumar588/Krikbuzz-Live
- Backend: https://krikbuzz-live-tfns.onrender.com
- Frontend: https://krikbuzz-live-web-two.vercel.app/

## Developer

Built as a full-stack development project using React, Node.js, MongoDB and real-time technologies.