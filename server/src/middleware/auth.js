// JWT authentication middleware
const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token in Authorization header
 * Extracts user ID from token and attaches to req.user
 */
const auth = (req, res, next) => {
  const authHeader = req.headers.authorization || '';

  // Check for Bearer token format
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify token and extract user ID
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'changeme');
    req.user = { id: decoded.id };
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = auth;

