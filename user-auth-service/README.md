# User Authentication Service

OAuth 2.0 authentication service for the My Trades stock trading application.

## Features

- **Google OAuth 2.0**: Secure authentication using Google accounts
- **JWT Tokens**: Stateless authentication with JSON Web Tokens
- **Demo Login**: Test authentication without OAuth setup
- **Session Management**: Secure session handling with HTTP-only cookies
- **Token Validation**: Centralized token validation for other services

## Setup

### 1. Install Dependencies

```bash
cd user-auth-service
npm install
```

### 2. Environment Configuration

Create a `.env` file in the `user-auth-service` directory:

```env
# OAuth 2.0 Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here_make_it_long_and_random
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=5001
NODE_ENV=development

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Session Secret
SESSION_SECRET=your_session_secret_here_make_it_random
```

### 3. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing project
3. Enable the Google+ API
4. Go to "Credentials" and create OAuth 2.0 Client IDs
5. Add authorized origins: `http://localhost:5001`
6. Add authorized redirect URIs: `http://localhost:5001/auth/google/callback`
7. Copy the Client ID and Client Secret to your `.env` file

### 4. Start the Service

```bash
npm start
# or for development with auto-reload
npm run dev
```

The service will start on `http://localhost:5001`

## API Endpoints

### Authentication Routes

#### GET `/auth/google`
Initiates Google OAuth 2.0 authentication flow.

#### GET `/auth/google/callback`
Handles OAuth callback and sets authentication cookies.

#### GET `/auth/me`
Returns current authenticated user information.

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "John Doe",
  "avatar": "https://..."
}
```

#### POST `/auth/logout`
Logs out the current user and clears authentication cookies.

#### POST `/auth/validate`
Validates JWT tokens for other services.

**Request:**
```json
{
  "token": "jwt_token_here"
}
```

**Response:**
```json
{
  "valid": true,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "avatar": "https://..."
  }
}
```

#### POST `/auth/demo-login`
Demo login for testing without OAuth setup.

**Request:**
```json
{
  "email": "test@example.com",
  "name": "Test User"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Demo login successful",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "name": "Test User",
    "avatar": "https://..."
  }
}
```

### Admin Routes (Development)

#### GET `/auth/users`
Returns all registered users (for development purposes).

#### GET `/health`
Health check endpoint.

## Security Features

- **HTTP-only Cookies**: JWT tokens stored in secure HTTP-only cookies
- **CSRF Protection**: SameSite cookie configuration
- **Token Expiration**: Configurable token expiry times
- **Secure Headers**: CORS and security headers configured
- **Session Management**: Secure session handling with Passport.js

## Integration

Other services can validate authentication by making requests to the `/auth/validate` endpoint with the user's JWT token.

Example middleware for Express.js:

```javascript
const authenticateToken = async (req, res, next) => {
  try {
    const token = req.cookies.token || req.headers.authorization?.replace('Bearer ', '');
    
    const response = await axios.post('http://localhost:5001/auth/validate', { token });
    
    if (response.data.valid) {
      req.user = response.data.user;
      next();
    } else {
      res.status(401).json({ error: 'Invalid token.' });
    }
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed.' });
  }
};
```

## Development

### Demo Mode

For development and testing, you can use the demo login feature which doesn't require Google OAuth setup. Simply call the `/auth/demo-login` endpoint with an email and name.

### User Storage

Currently uses in-memory storage for simplicity. In production, replace with a proper database (PostgreSQL, MongoDB, etc.).

### Environment Variables

All configuration is handled through environment variables with fallback defaults for development.

## Production Deployment

1. Set `NODE_ENV=production`
2. Use secure random values for JWT_SECRET and SESSION_SECRET
3. Configure proper HTTPS and secure cookie settings
4. Set up proper database storage
5. Configure production OAuth redirect URLs
6. Enable rate limiting and additional security measures

## Troubleshooting

### Common Issues

1. **OAuth not working**: Check Google Cloud Console settings and redirect URLs
2. **CORS errors**: Verify frontend URL in configuration
3. **Token validation fails**: Check JWT secret consistency across services
4. **Cookies not set**: Verify SameSite and secure settings for your environment
