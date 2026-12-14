# EduNova — Smart Education Platform

A beginner-friendly hackathon MVP with a responsive frontend and a Node.js/Express backend.

## Features
- Dashboard with course, lesson, learning-hour and completion statistics
- Course cards with lesson progress
- Progress updates saved by the backend
- Four-question web development practice quiz; results are saved
- Study assistant with sample educational responses
- Responsive layout for desktop, tablet and mobile

## Requirements
- Node.js 18+ and npm

## Run on Ubuntu / Linux
1. Extract the ZIP file.
2. Open a terminal inside the `edunova` folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open `http://localhost:3000` in your browser.

## Project structure
```text
edunova/
├── server.js          # Express backend and API routes
├── data.json          # Demo data persisted locally
├── package.json
└── public/
    ├── index.html     # Frontend page
    ├── style.css      # Responsive design
    └── app.js         # Frontend behaviour and API calls
```

## API routes
- `GET /api/health` — server status
- `GET /api/dashboard` — dashboard data and statistics
- `GET /api/courses` — course list
- `POST /api/progress` — update completed lessons
- `POST /api/quiz` — submit quiz answers and save score
- `POST /api/assistant` — get a demo study-assistant response

## Important hackathon note
This is a working MVP, not a production learning management system. The assistant uses predefined sample responses, not a live AI model. Data is stored in a local JSON file and there is no login/authentication yet. For a real deployment, add user accounts, a database such as PostgreSQL or MongoDB, input validation, secure authentication and an AI provider integration.
