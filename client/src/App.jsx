// Main application component with routing configuration
import { Navigate, Route, Routes } from 'react-router-dom';

import Header from './components/Header';
import { AuthProvider } from './context/AuthContext';
import { AuthModalProvider } from './context/AuthModalContext';
import BookingsPage from './pages/BookingsPage';
import MovieDetailPage from './pages/MovieDetailPage';
import MoviesPage from './pages/MoviesPage';
import ShowBookingPage from './pages/ShowBookingPage';
import AboutPage from './pages/AboutPage';
import ProfilePage from './pages/ProfilePage';

// Define all application routes
const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<MoviesPage />} />
    <Route path="/movies/:movieId" element={<MovieDetailPage />} />
    <Route path="/movies/:movieId/show/:showId" element={<ShowBookingPage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/bookings" element={<BookingsPage />} />
    <Route path="/profile" element={<ProfilePage />} />
    {/* Redirect all unknown routes to home */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

// Main app wrapper with context providers
const App = () => (
  <AuthProvider>
    <AuthModalProvider>
      <div className="app">
        <Header />
        <main className="app-main">
          <AppRoutes />
        </main>
      </div>
    </AuthModalProvider>
  </AuthProvider>
);

export default App;
