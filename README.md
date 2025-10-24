# My Trades - Real-time Stock Trading Application

A full-stack authenticated stock trading application with real-time price updates using WebSockets. The application consists of a Node.js backend service, OAuth 2.0 authentication service, and a React frontend with secure user authentication.

## Features

### 🔐 Authentication & Security
- **OAuth 2.0 Authentication**: Secure login with Google accounts
- **JWT Tokens**: Stateless authentication with secure HTTP-only cookies
- **Demo Login**: Test the app without OAuth setup
- **Protected Routes**: All trading operations require authentication
- **User-specific Portfolios**: Each user has their own isolated portfolio and transaction history

### 📈 Trading & Portfolio Management
- **Real-time Updates**: Stock prices update every 2 seconds via WebSocket connections
- **10 Popular Stocks**: Displays major stocks including AAPL, GOOGL, MSFT, AMZN, TSLA, META, NVDA, NFLX, JPM, and V
- **Live Price Changes**: Shows percentage changes from original prices with color coding
- **Buy/Sell Trading**: Complete trading functionality with buy and sell operations
- **Portfolio Management**: Track your holdings, cash balance, and total portfolio value
- **Real-time Portfolio Updates**: Portfolio values update automatically with price changes
- **Trading Validation**: Prevents invalid trades (insufficient funds, overselling, etc.)
- **Transaction History**: Complete record of all buy/sell transactions
- **Average Cost Tracking**: Calculates average purchase price for holdings

### 🎨 User Experience
- **Success/Error Notifications**: User feedback for all trading operations
- **Modern UI**: Beautiful, responsive design with gradient backgrounds and glass-morphism effects
- **User Dashboard**: Personalized header with user info and logout functionality
- **Connection Status**: Visual indicator showing WebSocket connection status
- **Mobile Responsive**: Fully responsive design that works on all devices
- **Loading States**: Smooth loading animations and transitions

## Project Structure

```
stock-trading/
├── .gitignore            # Comprehensive gitignore for all services
├── README.md             # Main project documentation
├── user-auth-service/    # OAuth 2.0 Authentication Service
│   ├── package.json
│   ├── auth-server.js
│   ├── config.js
│   ├── env.example       # Environment variables template
│   └── README.md
├── backend/              # Node.js WebSocket & Trading Server
│   ├── package.json
│   └── server.js
└── frontend/
    └── my-trades/        # React Application
        ├── package.json
        ├── src/
        │   ├── App.js
        │   ├── App.css
        │   ├── contexts/
        │   │   └── AuthContext.js
        │   └── components/
        │       ├── StockList.js
        │       ├── StockList.css
        │       ├── Portfolio.js
        │       ├── Portfolio.css
        │       ├── TradingModal.js
        │       ├── TradingModal.css
        │       ├── Login.js
        │       ├── Login.css
        │       ├── Header.js
        │       └── Header.css
        └── public/
```

## Installation & Setup

### 1. Authentication Service Setup

1. Navigate to the auth service directory:
```bash
cd user-auth-service
```

2. Install dependencies:
```bash
npm install
```

3. Create environment configuration (optional for demo):
```bash
# Create .env file with your OAuth credentials
# See user-auth-service/README.md for detailed setup
```

4. Start the authentication service:
```bash
npm start
```

The auth service will start on `http://localhost:5001`

### 2. Backend Trading Service Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the backend server:
```bash
npm start
```

The backend server will start on `http://localhost:5000`

### 3. Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend/my-trades
```

2. Install dependencies (if not already installed):
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The React application will start on `http://localhost:3000`

### 4. Quick Start (All Services)

To start all services simultaneously, open three terminal windows:

**Terminal 1 - Auth Service:**
```bash
cd user-auth-service && npm start
```

**Terminal 2 - Backend Service:**
```bash
cd backend && npm start  
```

**Terminal 3 - Frontend:**
```bash
cd frontend/my-trades && npm start
```

## Usage

1. **Start All Services**: Start the auth service (port 5001), backend (port 5000), and frontend (port 3000)
2. **Access the Application**: Open your browser to `http://localhost:3000`
3. **Authentication**: 
   - **Google OAuth**: Click "Continue with Google" for secure authentication
   - **Demo Login**: Use the demo login feature with any email/name for testing
4. **Start Trading**: Once authenticated, you'll see:
   - Your portfolio dashboard with $100,000 starting cash
   - Live stock prices updating every 2 seconds
   - Buy/Sell buttons for each stock
5. **Portfolio Management**: Monitor your holdings, gains/losses, and transaction history in real-time

### Authentication Flow

1. **Login Screen**: Users see login options (Google OAuth or Demo)
2. **Authentication**: Secure JWT tokens stored in HTTP-only cookies
3. **Protected Access**: All trading and portfolio features require authentication
4. **User Session**: Personalized experience with user-specific portfolios
5. **Logout**: Secure logout clears all authentication data

## Technical Details

### Authentication Service (Node.js)
- **OAuth 2.0**: Google OAuth implementation with Passport.js
- **JWT Tokens**: Secure stateless authentication
- **HTTP-only Cookies**: Secure token storage
- **Session Management**: Express sessions with secure configuration
- **Token Validation**: Centralized authentication for all services
- **Demo Mode**: Testing without OAuth setup

### Backend Trading Service (Node.js)
- **Express.js**: Web server framework with authentication middleware
- **Socket.IO**: WebSocket implementation for real-time communication
- **Authentication Middleware**: JWT token validation for protected routes
- **User-specific Data**: Isolated portfolios and transactions per user
- **CORS**: Cross-origin resource sharing with credentials support
- **Dynamic Pricing**: Stock prices change randomly every 2 seconds
- **RESTful API**: Protected trading and portfolio endpoints

### Frontend (React)
- **Authentication Context**: React Context API for global auth state
- **Protected Routes**: Conditional rendering based on authentication
- **Socket.IO Client**: WebSocket client for real-time updates
- **React Hooks**: useState and useEffect for state management
- **HTTP-only Cookies**: Automatic credential handling
- **Responsive Design**: CSS Grid and Flexbox for layout
- **Modern Styling**: Glass-morphism effects and gradient backgrounds
- **Real-time UI Updates**: Automatic re-rendering on price and portfolio changes
- **User Dashboard**: Personalized header and portfolio management

### Stock Data
The application tracks 10 major stocks:
- **AAPL** - Apple Inc.
- **GOOGL** - Alphabet Inc.
- **MSFT** - Microsoft Corporation
- **AMZN** - Amazon.com Inc.
- **TSLA** - Tesla Inc.
- **META** - Meta Platforms Inc.
- **NVDA** - NVIDIA Corporation
- **NFLX** - Netflix Inc.
- **JPM** - JPMorgan Chase & Co.
- **V** - Visa Inc.

## API Endpoints

### Authentication Service Endpoints (Port 5001)

#### GET /auth/google
Initiates Google OAuth 2.0 authentication flow.

#### GET /auth/google/callback
Handles OAuth callback and sets authentication cookies.

#### GET /auth/me
Returns current authenticated user information.
**Authentication Required**: Yes

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "John Doe",
  "avatar": "https://..."
}
```

#### POST /auth/logout
Logs out the current user and clears authentication cookies.
**Authentication Required**: Yes

#### POST /auth/validate
Validates JWT tokens for other services.

**Request:**
```json
{
  "token": "jwt_token_here"
}
```

#### POST /auth/demo-login
Demo login for testing without OAuth setup.

**Request:**
```json
{
  "email": "test@example.com",
  "name": "Test User"
}
```

### Trading Service Endpoints (Port 5000)

#### GET /api/stocks
Returns the current list of all stocks with their prices and changes.
**Authentication Required**: No

**Response:**
```json
[
  {
    "symbol": "AAPL",
    "name": "Apple Inc.",
    "price": 175.25,
    "change": 2.34
  }
]
```

#### GET /api/portfolio
Returns the user's portfolio information including cash balance, holdings, and total value.
**Authentication Required**: Yes

**Response:**
```json
{
  "cash": 95000.00,
  "totalValue": 103500.00,
  "holdings": [
    {
      "symbol": "AAPL",
      "quantity": 50,
      "avgPrice": 170.00,
      "currentPrice": 175.25,
      "currentValue": 8762.50,
      "totalGainLoss": 262.50
    }
  ]
}
```

#### POST /api/buy
Execute a buy order for a specific stock.
**Authentication Required**: Yes

**Request Body:**
```json
{
  "symbol": "AAPL",
  "quantity": 10
}
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully bought 10 shares of AAPL",
  "transaction": {
    "id": 1698123456789,
    "type": "BUY",
    "symbol": "AAPL",
    "quantity": 10,
    "price": 175.25,
    "total": 1752.50,
    "timestamp": "2023-10-24T10:30:45.123Z",
    "userId": 1
  }
}
```

#### POST /api/sell
Execute a sell order for a specific stock.
**Authentication Required**: Yes

**Request Body:**
```json
{
  "symbol": "AAPL",
  "quantity": 5
}
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully sold 5 shares of AAPL",
  "transaction": {
    "id": 1698123456790,
    "type": "SELL",
    "symbol": "AAPL",
    "quantity": 5,
    "price": 175.25,
    "total": 876.25,
    "timestamp": "2023-10-24T10:35:20.456Z",
    "userId": 1
  }
}
```

#### GET /api/transactions
Returns the user's transaction history (most recent first).
**Authentication Required**: Yes

**Response:**
```json
[
  {
    "id": 1698123456790,
    "type": "SELL",
    "symbol": "AAPL",
    "quantity": 5,
    "price": 175.25,
    "total": 876.25,
    "timestamp": "2023-10-24T10:35:20.456Z",
    "userId": 1
  }
]
```

## WebSocket Events

### stockUpdate
Broadcasts updated stock prices to all connected clients every 2 seconds.

**Payload:**
```json
[
  {
    "symbol": "AAPL",
    "name": "Apple Inc.",
    "price": 175.25,
    "change": 2.34
  }
]
```

### portfolioUpdate
Broadcasts portfolio updates (cash and total value) when trades are executed.

**Payload:**
```json
{
  "cash": 95000.00,
  "totalValue": 103500.00
}
```

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Auth Service Development
```bash
cd user-auth-service
npm run dev  # Uses nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend/my-trades
npm start    # React development server with hot reload
```

## Git Setup & Best Practices

### Initial Setup
```bash
# Clone the repository
git clone <repository-url>
cd stock-trading

# Install dependencies for all services
npm install --prefix user-auth-service
npm install --prefix backend
npm install --prefix frontend/my-trades
```

### Environment Variables
```bash
# Create environment files (these are gitignored for security)
cp user-auth-service/env.example user-auth-service/.env
# Edit the .env files with your actual credentials
```

### Gitignore Coverage
The `.gitignore` file includes:
- **Node.js**: `node_modules/`, `npm-debug.log*`, cache files
- **Environment**: `.env*` files (keep secrets safe)
- **Build outputs**: `build/`, `dist/`, React build files
- **IDE files**: `.vscode/`, `.idea/`, editor temp files
- **OS files**: `.DS_Store`, `Thumbs.db`, system files
- **Logs**: All log files and debug outputs
- **Service-specific**: Each service's sensitive files

### Branch Strategy
```bash
# Create feature branches
git checkout -b feature/your-feature-name

# Commit with clear messages
git commit -m "feat: add user authentication with OAuth 2.0"
git commit -m "fix: resolve portfolio calculation bug"
git commit -m "docs: update API documentation"
```

## Production Deployment

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend/my-trades
npm run build
npm install -g serve
serve -s build
```

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test both frontend and backend
5. Submit a pull request

## License

MIT License - feel free to use this project for learning and development purposes.
