# Krikbuzz Live – System Architecture

## 1. Project Overview

Krikbuzz Live is a full-stack cricket match centre built using React, Node.js, Express, MongoDB and Socket.IO.

It provides a simulated live scoreboard, ball-by-ball updates, user predictions, a leaderboard and fan chat.

## 2. Architecture Diagram

```mermaid
flowchart TD
    A[React Frontend - Vite] --> B[Express REST API]
    A <--> C[Socket.IO Client]
    B --> D[Controllers and Routes]
    D --> E[MongoDB Database]
    C <--> F[Socket.IO Server]
    F --> E
    D --> G[Gemini API Integration]
```

## 3. Technology Stack

- **Frontend:** React.js, Vite, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Real-time Communication:** Socket.IO
- **Authentication:** JWT and bcryptjs
- **AI Integration:** Google Gemini API

## 4. Main Components

### Frontend
The React application displays match information, scoreboard, ball updates, predictions, leaderboard and fan chat. It communicates with the backend using API requests and Socket.IO.

### Backend
The Express server manages REST APIs, authentication, match operations, predictions and chat functionality.

### Database
MongoDB stores application data using Mongoose models.

### Real-time Communication
Socket.IO manages the connection between the frontend and backend for live match-related updates.

### AI Integration
The project includes Google Gemini API integration for AI-based fan chat functionality.

## 5. Database Models

| Model | Purpose |
|---|---|
| User | Stores user and authentication information |
| Match | Stores match details and scores |
| Ball | Stores ball-by-ball information |
| Prediction | Stores user match predictions |
| Chat | Stores fan chat messages |

## 6. API Design

The backend provides REST endpoints for:

- User registration and login
- Match creation and retrieval
- Ball updates and commentary
- User predictions
- Leaderboard data
- Fan chat messages

## 7. Design Decisions and Trade-offs

- React was selected to build a responsive and reusable user interface.
- Express.js provides a simple structure for backend APIs.
- MongoDB provides flexible storage for match and user data.
- Socket.IO supports real-time communication.
- JWT is used for protected user operations.
- A simulated match is used to demonstrate live match updates without depending on an external cricket data provider.

## 8. Future Improvements

- Integrate a real-time cricket data provider.
- Improve automated testing.
- Add more AI-powered match insights.
- Improve scalability and real-time performance.