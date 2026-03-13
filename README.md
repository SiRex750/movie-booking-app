# Movie Booking MERN App

A full-stack movie ticket booking application built with the MERN stack. Users can register, browse movie shows by theatre, pick seats on an interactive layout, and review their booking history.

## Features
- JWT-based authentication with login/signup flows
- Show catalogue filtered by theatre with real-time seat availability
- Interactive seat selection that prevents double-booking and supports multiple seats per booking
- Booking history page that lists previous reservations with show details
- User profile with preferences for personalized movie recommendations
- Seeded sample data for quick local testing

## Tech Stack
- **Frontend:** React 19, Vite, React Router, Axios, JavaScript (no TypeScript)
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT, bcrypt

## Prerequisites
- Node.js 18+
- npm 9+
- MongoDB instance (local `mongod` or a connection string)

## Setup
1. Clone or download the repository
2. Copy environment templates and update them as needed:
   - `server/.env.example` → `server/.env`
   - `client/.env.example` → `client/.env`
3. Install dependencies:
   ```bash
   npm install --prefix server
   npm install --prefix client
   ```
4. Start MongoDB locally (or ensure your connection string in `.env` is reachable)
5. Run the development servers in separate terminals or via VS Code tasks:
   ```bash
   npm run dev --prefix server
   npm run dev --prefix client
   ```
6. Open the client at `http://localhost:5173`. The backend defaults to `http://localhost:5000`

## Scripts
| Location | Command | Description |
| --- | --- | --- |
| server | `npm run dev` | Start Express server with nodemon |
| server | `npm start` | Start Express server without file watching |
| client | `npm run dev` | Start Vite dev server |
| client | `npm run build` | Create production build |
| client | `npm run preview` | Preview production build |

## Project Structure
```
movie-booking/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── context/     # React context providers (Auth, Modal)
│   │   ├── pages/       # Page components (Movies, Bookings, Profile)
│   │   ├── utils/       # Helper functions
│   │   ├── api.js       # Axios configuration
│   │   ├── App.jsx      # Root component with routing
│   │   └── main.jsx     # Entry point
│   └── package.json
└── server/              # Express backend
    ├── src/
    │   ├── config/      # Database configuration
    │   ├── middleware/  # Authentication middleware
    │   ├── models/      # Mongoose schemas
    │   ├── routes/      # API route handlers
    │   ├── utils/       # Helper utilities
    │   └── index.js     # Server entry point
    └── package.json
```

## API Overview
- `POST /api/auth/signup` – Register a new user and receive a JWT
- `POST /api/auth/login` – Log in and receive a JWT
- `GET /api/auth/me` – Retrieve user profile and booking history (requires token)
- `PATCH /api/auth/me` – Update user profile and preferences (requires token)
- `GET /api/movies` – List all movies with showtimes
- `GET /api/movies/:id` – Get movie details with available showtimes by theatre
- `GET /api/movies/recommended` – Get personalized movie recommendations (requires token)
- `GET /api/shows` – List shows with availability (optional query params)
- `GET /api/shows/:id` – Fetch a show with seat layout
- `POST /api/bookings` – Reserve seats for a show (requires token)
- `GET /api/bookings` – List bookings for the authenticated user (requires token)
- `PATCH /api/bookings/:id` – Update seat selection for existing booking (requires token)
- `DELETE /api/bookings/:id` – Cancel a booking (requires token)

## Code Comments
All files include helpful comments explaining:
- Function purposes and parameters
- Component props and behavior
- API endpoints and their usage
- Business logic and data flow

## Notes
- The backend seeds sample movie/show data on first run if the collection is empty
- Update `JWT_SECRET` in `server/.env` before deploying to production
- All code is written in JavaScript (no TypeScript) for simplicity
- The codebase has been optimized to remove redundant files and folders

