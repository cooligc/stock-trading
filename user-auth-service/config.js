require('dotenv').config();

const config = {
  // OAuth 2.0 Configuration
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || 'demo_client_id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'demo_client_secret'
  },
  
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback_jwt_secret_for_development_only',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },
  
  // Server Configuration
  port: process.env.PORT || 5001,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // URLs
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  backendUrl: process.env.BACKEND_URL || 'http://localhost:5000',
  
  // Session Configuration
  session: {
    secret: process.env.SESSION_SECRET || 'fallback_session_secret_for_development'
  }
};

module.exports = config;
