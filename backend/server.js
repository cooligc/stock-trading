const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const axios = require('axios');
const cookieParser = require('cookie-parser');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Auth service configuration
const AUTH_SERVICE_URL = 'http://localhost:5001';

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  try {
    const token = req.cookies.token || req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    // Validate token with auth service
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/validate`, { token }, {
      timeout: 5000
    });

    if (response.data.valid) {
      req.user = response.data.user;
      next();
    } else {
      res.status(401).json({ error: 'Invalid token.' });
    }
  } catch (error) {
    console.error('Authentication error:', error.message);
    res.status(401).json({ error: 'Authentication failed.' });
  }
};

// Initial stock data with 10 popular stocks
const stocks = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 175.25, change: 0 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 2450.80, change: 0 },
  { symbol: 'MSFT', name: 'Microsoft Corporation', price: 385.50, change: 0 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 3200.15, change: 0 },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 850.75, change: 0 },
  { symbol: 'META', name: 'Meta Platforms Inc.', price: 325.40, change: 0 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 475.90, change: 0 },
  { symbol: 'NFLX', name: 'Netflix Inc.', price: 425.30, change: 0 },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', price: 145.20, change: 0 },
  { symbol: 'V', name: 'Visa Inc.', price: 225.80, change: 0 }
];

// Store original prices for percentage calculation
const originalPrices = stocks.map(stock => ({ ...stock }));

// User portfolios and trading data (in production, use a database)
const userPortfolios = {}; // { userId: { cash, holdings, totalValue } }
const userTransactions = {}; // { userId: [...transactions] }

// Initialize user portfolio
function initializeUserPortfolio(userId) {
  if (!userPortfolios[userId]) {
    userPortfolios[userId] = {
      cash: 100000, // Starting with $100,000
      holdings: {}, // { symbol: { quantity: number, avgPrice: number } }
      totalValue: 100000
    };
  }
  
  if (!userTransactions[userId]) {
    userTransactions[userId] = [];
  }
}

// Get user portfolio
function getUserPortfolio(userId) {
  initializeUserPortfolio(userId);
  return userPortfolios[userId];
}

// Get user transactions
function getUserTransactions(userId) {
  initializeUserPortfolio(userId);
  return userTransactions[userId];
}

// Helper function to calculate user portfolio value
function calculateUserPortfolioValue(userId) {
  const portfolio = getUserPortfolio(userId);
  let holdingsValue = 0;
  for (const symbol in portfolio.holdings) {
    const holding = portfolio.holdings[symbol];
    const currentStock = stocks.find(s => s.symbol === symbol);
    if (currentStock && holding.quantity > 0) {
      holdingsValue += holding.quantity * currentStock.price;
    }
  }
  portfolio.totalValue = portfolio.cash + holdingsValue;
  return portfolio.totalValue;
}

// Helper function to find stock by symbol
function findStock(symbol) {
  return stocks.find(stock => stock.symbol === symbol);
}

// Function to generate random price changes
function generatePriceChange() {
  return (Math.random() - 0.5) * 10; // Random change between -5 and +5
}

// Function to update stock prices
function updateStockPrices() {
  stocks.forEach((stock, index) => {
    const change = generatePriceChange();
    const newPrice = Math.max(stock.price + change, 1); // Ensure price doesn't go below $1
    
    stock.change = ((newPrice - originalPrices[index].price) / originalPrices[index].price) * 100;
    stock.price = Math.round(newPrice * 100) / 100; // Round to 2 decimal places
  });
  
  // Emit updated prices to all connected clients
  io.emit('stockUpdate', stocks);
}

// REST API endpoint to get all stocks
app.get('/api/stocks', (req, res) => {
  res.json(stocks);
});

// REST API endpoint to get portfolio (protected)
app.get('/api/portfolio', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const portfolio = getUserPortfolio(userId);
  calculateUserPortfolioValue(userId);
  
  res.json({
    ...portfolio,
    holdings: Object.keys(portfolio.holdings).map(symbol => ({
      symbol,
      quantity: portfolio.holdings[symbol].quantity,
      avgPrice: portfolio.holdings[symbol].avgPrice,
      currentPrice: findStock(symbol)?.price || 0,
      currentValue: (portfolio.holdings[symbol].quantity * (findStock(symbol)?.price || 0)),
      totalGainLoss: (portfolio.holdings[symbol].quantity * (findStock(symbol)?.price || 0)) - (portfolio.holdings[symbol].quantity * portfolio.holdings[symbol].avgPrice)
    })).filter(holding => holding.quantity > 0)
  });
});

// REST API endpoint to get transaction history (protected)
app.get('/api/transactions', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const transactions = getUserTransactions(userId);
  res.json(transactions.slice().reverse()); // Return most recent first
});

// REST API endpoint to buy stocks (protected)
app.post('/api/buy', authenticateToken, (req, res) => {
  const { symbol, quantity } = req.body;
  const userId = req.user.id;
  
  // Validation
  if (!symbol || !quantity || quantity <= 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid symbol or quantity' 
    });
  }

  const stock = findStock(symbol);
  if (!stock) {
    return res.status(404).json({ 
      success: false, 
      message: 'Stock not found' 
    });
  }

  const portfolio = getUserPortfolio(userId);
  const transactions = getUserTransactions(userId);
  const totalCost = stock.price * quantity;
  
  if (portfolio.cash < totalCost) {
    return res.status(400).json({ 
      success: false, 
      message: 'Insufficient funds' 
    });
  }

  // Execute buy order
  portfolio.cash -= totalCost;
  
  if (portfolio.holdings[symbol]) {
    // Update existing holding with average price calculation
    const existingValue = portfolio.holdings[symbol].quantity * portfolio.holdings[symbol].avgPrice;
    const newTotalQuantity = portfolio.holdings[symbol].quantity + quantity;
    const newAvgPrice = (existingValue + totalCost) / newTotalQuantity;
    
    portfolio.holdings[symbol] = {
      quantity: newTotalQuantity,
      avgPrice: Math.round(newAvgPrice * 100) / 100
    };
  } else {
    // New holding
    portfolio.holdings[symbol] = {
      quantity: quantity,
      avgPrice: stock.price
    };
  }

  // Add transaction record
  const transaction = {
    id: Date.now(),
    type: 'BUY',
    symbol: symbol,
    quantity: quantity,
    price: stock.price,
    total: totalCost,
    timestamp: new Date().toISOString(),
    userId: userId
  };
  transactions.push(transaction);

  calculateUserPortfolioValue(userId);

  // Emit portfolio update to specific user (for future WebSocket authentication)
  io.emit('portfolioUpdate', {
    userId: userId,
    cash: portfolio.cash,
    totalValue: portfolio.totalValue
  });

  res.json({ 
    success: true, 
    message: `Successfully bought ${quantity} shares of ${symbol}`,
    transaction: transaction
  });
});

// REST API endpoint to sell stocks (protected)
app.post('/api/sell', authenticateToken, (req, res) => {
  const { symbol, quantity } = req.body;
  const userId = req.user.id;
  
  // Validation
  if (!symbol || !quantity || quantity <= 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid symbol or quantity' 
    });
  }

  const stock = findStock(symbol);
  if (!stock) {
    return res.status(404).json({ 
      success: false, 
      message: 'Stock not found' 
    });
  }

  const portfolio = getUserPortfolio(userId);
  const transactions = getUserTransactions(userId);

  if (!portfolio.holdings[symbol] || portfolio.holdings[symbol].quantity < quantity) {
    return res.status(400).json({ 
      success: false, 
      message: 'Insufficient shares to sell' 
    });
  }

  // Execute sell order
  const totalRevenue = stock.price * quantity;
  portfolio.cash += totalRevenue;
  portfolio.holdings[symbol].quantity -= quantity;

  // Remove holding if quantity becomes 0
  if (portfolio.holdings[symbol].quantity === 0) {
    delete portfolio.holdings[symbol];
  }

  // Add transaction record
  const transaction = {
    id: Date.now(),
    type: 'SELL',
    symbol: symbol,
    quantity: quantity,
    price: stock.price,
    total: totalRevenue,
    timestamp: new Date().toISOString(),
    userId: userId
  };
  transactions.push(transaction);

  calculateUserPortfolioValue(userId);

  // Emit portfolio update to specific user
  io.emit('portfolioUpdate', {
    userId: userId,
    cash: portfolio.cash,
    totalValue: portfolio.totalValue
  });

  res.json({ 
    success: true, 
    message: `Successfully sold ${quantity} shares of ${symbol}`,
    transaction: transaction
  });
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  // Send initial stock data to the newly connected client
  socket.emit('stockUpdate', stocks);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Update stock prices every 2 seconds
setInterval(updateStockPrices, 2000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Stock trading server running on port ${PORT}`);
  console.log('WebSocket server is ready for connections');
});
