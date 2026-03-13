// Simple API helper - talks to our backend server
// This file makes HTTP requests (GET, POST, etc.) easier
import axios from 'axios';

// Where is our backend server? Default is localhost:5000
const SERVER_URL = 'http://localhost:5000/api';

// Create a simple axios instance that always points to our server
const api = axios.create({
  baseURL: SERVER_URL,
});

// IMPORTANT: Before every request, add the user's token if they're logged in
// This is called an "interceptor" - it runs before each request
api.interceptors.request.use((config) => {
  // Check if user has a token saved in browser
  const token = localStorage.getItem('token');
  
  if (token) {
    // Add token to request headers so server knows who's making the request
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});

export default api;
