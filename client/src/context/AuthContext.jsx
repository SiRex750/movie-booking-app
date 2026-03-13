/*
 * AUTHENTICATION CONTEXT
 * 
 * This file manages user login/logout across the entire app.
 * Think of it as a "global state" for user information.
 * 
 * Key concepts for beginners:
 * - Context = A way to share data across all components without passing props
 * - useState = Store data that can change (like user info)
 * - useEffect = Run code when something changes (like when user logs in)
 */

import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';

// Create the context - like creating a "box" to store user data
const AuthContext = createContext();

// This component wraps our whole app and provides user data to everyone
export const AuthProvider = ({ children }) => {
  // STATE: Store user information
  const [user, setUser] = useState(null);           // Currently logged in user (or null)
  const [bookings, setBookings] = useState([]);     // User's movie bookings
  const [isLoading, setIsLoading] = useState(true); // Are we fetching data?

  // FUNCTION: Login a user
  const login = async (email, password) => {
    try {
      // Send login request to backend
      const response = await api.post('/auth/login', { email, password });
      
      // Save the token (like a "key") in browser storage
      localStorage.setItem('token', response.data.token);
      
      // Save user info in state
      setUser(response.data.user);
      
      // Fetch their bookings
      await fetchUserData();
    } catch (error) {
      // If login fails, show the error message
      const message = error.response?.data?.message || 'Login failed';
      throw new Error(message);
    }
  };

  // FUNCTION: Sign up a new user
  const signup = async (name, email, password, extras = {}) => {
    try {
      // Send signup request with all user info
      const response = await api.post('/auth/signup', {
        name,
        email,
        password,
        ...extras
      });
      
      // Save token and user (same as login)
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      await fetchUserData();
    } catch (error) {
      const message = error.response?.data?.message || 'Signup failed';
      throw new Error(message);
    }
  };

  // FUNCTION: Logout user
  const logout = () => {
    // Clear everything - token, user, bookings
    localStorage.removeItem('token');
    setUser(null);
    setBookings([]);
  };

  // FUNCTION: Fetch user profile and bookings from backend
  const fetchUserData = async () => {
    try {
      // Ask backend for user info (token is automatically sent by api.js)
      const response = await api.get('/auth/me');
      setUser(response.data.user);
      setBookings(response.data.bookings);
    } catch (error) {
      // If fetch fails, user is probably not logged in
      logout();
    }
  };

  // FUNCTION: Refresh user data (useful after making a booking)
  const refreshProfile = async () => {
    await fetchUserData();
  };

  // EFFECT: When component first loads, check if user is already logged in
  useEffect(() => {
    const checkLoginStatus = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        // User has a token, fetch their data
        await fetchUserData();
      }
      setIsLoading(false);
    };

    checkLoginStatus();
  }, []); // Empty array = run once when app starts

  // PROVIDE: Give all this data and functions to child components
  const value = {
    user,           // Current user object
    bookings,       // Array of user's bookings
    isLoading,      // Is data still loading?
    login,          // Function to login
    signup,         // Function to signup
    logout,         // Function to logout
    refreshProfile  // Function to refresh data
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// HOOK: Easy way for components to use auth data
// Just call: const { user, login, logout } = useAuth();
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};
