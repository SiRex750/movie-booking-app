# Movie Booking App - Undergraduate Guide

## 🎓 Project Overview for Students

This is a **full-stack web application** - meaning it has both a frontend (what users see) and backend (server that stores data). It's built using the **MERN stack** which stands for:
- **M**ongoDB - Database (stores movies, users, bookings)
- **E**xpress - Backend framework (handles requests)
- **R**eact - Frontend library (creates the UI)
- **N**ode.js - JavaScript runtime (runs the backend)

## 📚 Core Concepts for Year 2 Students

### 1. How the Frontend Works (React)

**Components** = Building blocks of the UI. Think of them like LEGO pieces.
- Each `.jsx` file is a component (like Header, MovieCard, etc.)
- Components can be nested inside each other
- They receive data through "props" (like function parameters)

**State** = Data that can change
- When state changes, React automatically updates the UI
- We use `useState` to create state variables
- Example: `const [user, setUser] = useState(null);`

**Context** = Global state shared across components
- Instead of passing props through many levels, context lets any component access shared data
- We use it for: user authentication, modal visibility
- Think of it like a "global variable" but better

**Hooks** = Special React functions that start with "use"
- `useState` - Store changeable data
- `useEffect` - Run code when something changes
- `useContext` - Access context data
- `useNavigate` - Navigate to different pages

### 2. How the Backend Works (Express + MongoDB)

**API Endpoints** = URLs that the frontend can request
- `GET /api/movies` - Get all movies
- `POST /api/auth/login` - Login a user
- Each endpoint is like a function that responds to requests

**Mongoose Models** = Blueprints for database data
- Define what a User, Movie, or Booking looks like
- Similar to a class definition in OOP

**Middleware** = Functions that run before your endpoint
- Authentication middleware checks if user is logged in
- Think of it like a security guard checking your ID

**JWT (JSON Web Token)** = How we identify users
- Like a digital ID card
- Frontend stores it, backend verifies it

## 🗂️ File Structure Explained

```
movie-booking/
├── client/                    # FRONTEND (React)
│   ├── src/
│   │   ├── components/        # Reusable UI pieces
│   │   │   ├── Header.jsx            → Navigation bar
│   │   │   ├── AuthDialog.jsx        → Login/signup popup
│   │   │   ├── SeatGrid.jsx          → Cinema seat layout
│   │   │   ├── SearchBar.jsx         → Movie search input
│   │   │   ├── PreferencePrompt.jsx  → Genre/language picker
│   │   │   └── RecommendedMovies.jsx → Movie recommendations
│   │   │
│   │   ├── context/           # Global state managers
│   │   │   ├── AuthContext.jsx       → User login state
│   │   │   └── AuthModalContext.jsx  → Login modal state
│   │   │
│   │   ├── pages/             # Full page components
│   │   │   ├── MoviesPage.jsx        → Browse all movies
│   │   │   ├── MovieDetailPage.jsx   → Single movie + showtimes
│   │   │   ├── ShowBookingPage.jsx   → Select seats for a show
│   │   │   ├── BookingsPage.jsx      → View your bookings
│   │   │   ├── ProfilePage.jsx       → Edit profile
│   │   │   └── AboutPage.jsx         → About the app
│   │   │
│   │   ├── utils/             # Helper functions
│   │   │   └── dateFormat.js         → Format dates nicely
│   │   │
│   │   ├── api.js             # HTTP request helper
│   │   ├── App.jsx            # Main app + routing
│   │   ├── main.jsx           # Entry point
│   │   └── style.css          # All styling
│   │
│   ├── index.html             # HTML template
│   ├── package.json           # Dependencies list
│   └── vite.config.js         # Build tool config
│
└── server/                    # BACKEND (Express + MongoDB)
    ├── src/
    │   ├── models/            # Database schemas
    │   │   ├── User.js               → User data structure
    │   │   ├── Show.js               → Movie show structure
    │   │   └── Booking.js            → Booking structure
    │   │
    │   ├── routes/            # API endpoints
    │   │   ├── authRoutes.js         → /api/auth/* (login, signup)
    │   │   ├── movieRoutes.js        → /api/movies/* (get movies)
    │   │   ├── showRoutes.js         → /api/shows/* (get showtimes)
    │   │   └── bookingRoutes.js      → /api/bookings/* (book seats)
    │   │
    │   ├── middleware/        # Request interceptors
    │   │   └── auth.js               → Check JWT token
    │   │
    │   ├── utils/             # Helper functions
    │   │   ├── generateToken.js      → Create JWT tokens
    │   │   ├── seatLayout.js         → Generate seat grids
    │   │   └── seedShows.js          → Add sample data
    │   │
    │   ├── config/            # Configuration
    │   │   └── db.js                 → MongoDB connection
    │   │
    │   └── index.js           # Server entry point
    │
    ├── package.json           # Dependencies list
    └── .env                   # Environment variables (secrets)
```

## 🔄 How Data Flows

### Example: Booking a Movie Seat

1. **User clicks a seat** → `ShowBookingPage.jsx`
2. **Component updates state** → `setSelectedSeats([...seats, 'A5'])`
3. **User clicks "Book"** → Calls API
4. **Frontend sends request** → `api.post('/bookings', { seats: ['A5'] })`
5. **Backend receives request** → `bookingRoutes.js`
6. **Middleware checks auth** → `auth.js` verifies JWT token
7. **Route handler processes** → Creates booking in database
8. **Backend sends response** → `{ id: '123', seats: ['A5'], price: 250 }`
9. **Frontend receives data** → Updates UI to show success
10. **Context refreshes** → `AuthContext` fetches updated bookings

## 🎯 Key Features to Understand

### 1. Authentication (Login/Signup)
- **Location**: `client/src/context/AuthContext.jsx` + `server/src/routes/authRoutes.js`
- **How it works**:
  1. User enters email/password
  2. Frontend sends to `/api/auth/login`
  3. Backend checks password (using bcrypt)
  4. Backend creates JWT token
  5. Frontend saves token in localStorage
  6. Token sent with every future request

### 2. Movie Browsing
- **Location**: `client/src/pages/MoviesPage.jsx` + `server/src/routes/movieRoutes.js`
- **How it works**:
  1. Page loads → `useEffect` runs
  2. Calls `api.get('/movies')`
  3. Backend queries MongoDB for all shows
  4. Returns array of movie objects
  5. Frontend displays in grid
  6. Search filters in real-time (client-side)

### 3. Seat Selection
- **Location**: `client/src/pages/ShowBookingPage.jsx` + `client/src/components/SeatGrid.jsx`
- **How it works**:
  1. Fetch show → Get seat layout from backend
  2. Display grid → Each seat is a button
  3. Track selection → `useState` stores selected seats
  4. Calculate price → Loop through selected seats
  5. Book seats → Send to `/api/bookings`
  6. Update availability → Refresh seat layout

### 4. User Preferences
- **Location**: `client/src/components/PreferencePrompt.jsx` + `client/src/pages/ProfilePage.jsx`
- **How it works**:
  1. User selects favorite genres/languages
  2. Save to backend → `api.patch('/auth/me')`
  3. Backend uses for recommendations
  4. Next time: `/api/movies/recommended` returns personalized list

## 🧪 Testing the App

### As a teacher, you can demo:

1. **Registration Flow**
   - Go to homepage
   - Click "Log in / Sign up"
   - Create account
   - See preferences prompt

2. **Booking Flow**
   - Browse movies
   - Click a movie
   - Select a showtime
   - Pick seats
   - Confirm booking
   - View in "Profile" page

3. **Profile Management**
   - Edit preferences
   - See personalized recommendations
   - View/cancel bookings

## 💡 Learning Points for Students

### Frontend Skills
- **React fundamentals**: Components, props, state
- **React Router**: Multi-page navigation
- **API calls**: Using axios for HTTP requests
- **State management**: Context API for global state
- **Form handling**: Controlled inputs, validation
- **Conditional rendering**: Show/hide based on state

### Backend Skills
- **REST API design**: GET, POST, PATCH, DELETE
- **MongoDB**: NoSQL database, Mongoose ODM
- **Authentication**: JWT tokens, password hashing
- **Middleware**: Request processing pipeline
- **Error handling**: Try-catch, status codes
- **Data validation**: Input sanitization

### Full-Stack Concepts
- **Client-Server architecture**
- **HTTP protocol**: Requests, responses, headers
- **JSON**: Data exchange format
- **Environment variables**: Configuration management
- **CORS**: Cross-origin requests
- **Token-based auth**: Stateless authentication

## 🚀 Running the Project

```bash
# 1. Start MongoDB (in separate terminal)
mongod

# 2. Start backend (in separate terminal)
cd server
npm install
npm run dev
# Server runs on http://localhost:5000

# 3. Start frontend (in separate terminal)
cd client
npm install
npm run dev
# App opens at http://localhost:5173
```

## 📖 Code Reading Order

For students learning the codebase, read in this order:

### Frontend (Easy → Hard)
1. `client/src/main.jsx` - Entry point
2. `client/src/App.jsx` - Routing
3. `client/src/components/Header.jsx` - Simple component
4. `client/src/components/SearchBar.jsx` - Props example
5. `client/src/context/AuthContext.jsx` - State management
6. `client/src/pages/MoviesPage.jsx` - API calls
7. `client/src/pages/MovieDetailPage.jsx` - URL parameters
8. `client/src/pages/ShowBookingPage.jsx` - Complex state

### Backend (Easy → Hard)
1. `server/src/index.js` - Entry point
2. `server/src/config/db.js` - Database connection
3. `server/src/models/User.js` - Schema definition
4. `server/src/middleware/auth.js` - Authentication
5. `server/src/routes/authRoutes.js` - API endpoints
6. `server/src/routes/movieRoutes.js` - Query examples
7. `server/src/routes/bookingRoutes.js` - Complex logic

## 🎓 Assessment Ideas

For teachers, this project demonstrates:

1. **Database Design** - Normalized schemas, relationships
2. **API Design** - RESTful endpoints, proper HTTP methods
3. **Authentication** - Secure password storage, token-based auth
4. **State Management** - React Context, props drilling solution
5. **Component Architecture** - Reusable components, composition
6. **Error Handling** - Try-catch blocks, user feedback
7. **Code Organization** - Separation of concerns, modular structure
8. **Documentation** - Clear comments, README
9. **User Experience** - Loading states, error messages, responsive design
10. **Security** - Password hashing, JWT, input validation

## 📝 Common Pitfalls to Explain

1. **Forgetting `await`** - Async functions need await
2. **Not checking null** - Always check if user/data exists
3. **Infinite loops** - Missing useEffect dependencies
4. **State mutations** - Don't modify state directly
5. **CORS errors** - Backend must allow frontend origin
6. **Token expiry** - Handle expired JWT gracefully
7. **MongoDB connection** - Check if MongoDB is running
8. **Port conflicts** - Make sure ports 5000 and 5173 are free

## 🎯 Extension Ideas for Students

1. Add movie reviews/ratings
2. Add payment gateway integration
3. Add email notifications
4. Add movie trailers (YouTube embed)
5. Add theatre location map
6. Add booking history export (PDF)
7. Add admin panel for managing movies
8. Add real-time seat updates (WebSockets)
9. Add dark mode toggle
10. Add multiple language support (i18n)

---

**This codebase is designed to be:**
- ✅ Simple enough for Year 2 undergrads
- ✅ Complex enough to demonstrate real-world patterns
- ✅ Well-commented for self-study
- ✅ Modular for easy extension
- ✅ Production-ready architecture (scaled down)
