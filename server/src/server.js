const dotenv = require('dotenv');
const { app, setupSocketIO } = require('./app');
const db = require('./config/db');

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3001;

// Create HTTP server
const http = require('http');
const server = http.createServer(app);

// Setup Socket.IO
const { io, emitToPolitician, emitToTV } = setupSocketIO(server);

// Store socket utilities globally for use in other modules
global.socketUtils = { emitToPolitician, emitToTV };

// Test database connection
db.raw('SELECT 1')
  .then(() => {
    console.log('Database connection successful');

    // Start server
    server.listen(PORT, () => {
      console.log(`🚀 JanPulse API Server running on port ${PORT}`);
      console.log(`📡 Socket.IO listening on ws://localhost:${PORT}`);
      console.log(`🏥 Health check: http://localhost:${PORT}/health`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed:', err);
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
    process.exit(0);
  });
});
// Start ingestion workers
const { scheduleIngestion } = require('./workers/ingestionWorker');

// Run ingestion immediately then every 30 minutes
setTimeout(async () => {
  try {
    await scheduleIngestion();
    setInterval(scheduleIngestion, 30 * 60 * 1000);
  } catch (err) {
    console.error('Ingestion scheduler error:', err.message);
  }
}, 5000); // Wait 5s for DB to be ready
