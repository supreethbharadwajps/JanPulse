const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const { apiLimiter } = require('./middleware/rateLimit');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const politicianRoutes = require('./routes/politicians');
const feedRoutes = require('./routes/feed');
const sentimentRoutes = require('./routes/sentiment');
const issuesRoutes = require('./routes/issues');
const postsRoutes = require('./routes/posts');
const pulseRoutes = require('./routes/pulse');
const tvRoutes = require('./routes/tv');

// Import socket.io setup
const setupSocketIO = require('./config/socket');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(apiLimiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/politicians', politicianRoutes);
app.use('/api/v1/politicians/:slug/mentions', feedRoutes);
app.use('/api/v1/politicians/:slug/sentiment', sentimentRoutes);
app.use('/api/v1/politicians/:slug/issues', issuesRoutes);
app.use('/api/v1/politicians/:slug/posts', postsRoutes);
app.use('/api/v1/pulse', pulseRoutes);
app.use('/api/v1/tv', tvRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'JanPulse API is running',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use(errorHandler);

module.exports = { app, setupSocketIO };