const express = require('express');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const session = require('express-session');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const config = require('./config');

const app = express();

// Middleware
app.use(cors({
  origin: [config.frontendUrl, config.backendUrl],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json());
app.use(cookieParser());
app.use(session({
  secret: config.session.secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: config.nodeEnv === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// In-memory user store (in production, use a database)
const users = [];

// Passport configuration
passport.use(new GoogleStrategy({
  clientID: config.google.clientId,
  clientSecret: config.google.clientSecret,
  callbackURL: `http://localhost:${config.port}/auth/google/callback`
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // Check if user already exists
    let user = users.find(u => u.googleId === profile.id);
    
    if (user) {
      return done(null, user);
    }
    
    // Create new user
    user = {
      id: users.length + 1,
      googleId: profile.id,
      email: profile.emails[0].value,
      name: profile.displayName,
      avatar: profile.photos[0].value,
      createdAt: new Date().toISOString()
    };
    
    users.push(user);
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  const user = users.find(u => u.id === id);
  done(null, user);
});

// Utility functions
const generateJWT = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar: user.avatar
  };
  
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn
  });
};

const verifyJWT = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (error) {
    return null;
  }
};

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'user-auth-service',
    timestamp: new Date().toISOString()
  });
});

// Get current user info
app.get('/auth/me', (req, res) => {
  const token = req.cookies.token || req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const decoded = verifyJWT(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  const user = users.find(u => u.id === decoded.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    avatar: user.avatar
  });
});

// Start OAuth login
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// OAuth callback
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: `${config.frontendUrl}/login?error=auth_failed` }),
  (req, res) => {
    // Generate JWT token
    const token = generateJWT(req.user);
    
    // Set token as HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });
    
    // Redirect to frontend with success
    res.redirect(`${config.frontendUrl}?auth=success`);
  }
);

// Logout
app.post('/auth/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    
    // Clear the token cookie
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
  });
});

// Token validation endpoint (for other services)
app.post('/auth/validate', (req, res) => {
  const token = req.body.token || req.cookies.token || req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ valid: false, error: 'No token provided' });
  }
  
  const decoded = verifyJWT(token);
  if (!decoded) {
    return res.status(401).json({ valid: false, error: 'Invalid token' });
  }
  
  const user = users.find(u => u.id === decoded.id);
  if (!user) {
    return res.status(404).json({ valid: false, error: 'User not found' });
  }
  
  res.json({
    valid: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar
    }
  });
});

// Get all users (admin endpoint - for development)
app.get('/auth/users', (req, res) => {
  res.json({
    users: users.map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt
    })),
    total: users.length
  });
});

// Demo login endpoint (for development/testing without OAuth setup)
app.post('/auth/demo-login', (req, res) => {
  const { email, name } = req.body;
  
  if (!email || !name) {
    return res.status(400).json({ error: 'Email and name required' });
  }
  
  // Check if demo user exists
  let user = users.find(u => u.email === email);
  
  if (!user) {
    // Create demo user
    user = {
      id: users.length + 1,
      googleId: `demo_${Date.now()}`,
      email: email,
      name: name,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=667eea&color=fff`,
      createdAt: new Date().toISOString(),
      isDemo: true
    };
    users.push(user);
  }
  
  // Generate JWT token
  const token = generateJWT(user);
  
  // Set token as HTTP-only cookie
  res.cookie('token', token, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  });
  
  res.json({
    success: true,
    message: 'Demo login successful',
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar
    }
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Auth service error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`🔐 User Auth Service running on port ${PORT}`);
  console.log(`📱 Frontend URL: ${config.frontendUrl}`);
  console.log(`🔗 Google OAuth: http://localhost:${PORT}/auth/google`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  
  if (config.nodeEnv === 'development') {
    console.log('\n📋 Demo login available at: POST /auth/demo-login');
  }
});
