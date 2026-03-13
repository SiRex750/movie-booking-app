// Header navigation component with user authentication state
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';

const Header = () => {
  const { user, logout } = useAuth();
  const { openAuthModal } = useAuthModal();

  return (
    <header className="app-header">
      {/* Brand/logo link to home */}
      <Link to="/" className="app-header__brand">
        <img 
          src="/logo.svg" 
          alt="Multiplex Logo" 
          className="app-header__brand-icon"
          style={{ width: '110px', height: '60px', objectFit: 'contain' }}
        />
        Multiplex Movie Booking App
      </Link>
      
      {/* Show different navigation for logged in vs logged out users */}
      {user ? (
        <div className="app-header__actions">
          <nav className="app-header__nav" aria-label="Primary navigation">
            <NavLink to="/" end>Movies</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/profile">Profile</NavLink>
          </nav>
          <span className="app-header__user">Hi, {user.name}</span>
          <button type="button" className="secondary" onClick={logout}>
            Log out
          </button>
        </div>
      ) : (
        <div className="app-header__actions">
          <nav className="app-header__nav" aria-label="Primary navigation">
            <NavLink to="/" end>Movies</NavLink>
            <NavLink to="/about">About</NavLink>
            <button type="button" className="link" onClick={() => openAuthModal({ mode: 'login' })}>
              Profile
            </button>
          </nav>
          <button type="button" className="secondary" onClick={() => openAuthModal({ mode: 'login' })}>
            Log in / Sign up
          </button>
        </div>
      )}
    </header>
  );
};

export default Header;
