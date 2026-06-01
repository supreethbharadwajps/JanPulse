const socketIo = require('socket.io');

const setupSocketIO = (server) => {
  const io = socketIo(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST']
    }
  });

  // Store connected clients
  const connectedClients = new Map();

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Join politician room
    socket.on('join:politician', (politicianSlug) => {
      socket.join(`politician:${politicianSlug}`);
      console.log(`Client ${socket.id} joined politician room: ${politicianSlug}`);

      // Store client info
      connectedClients.set(socket.id, { politicianSlug, type: 'dashboard' });
    });

    // Join TV room
    socket.on('join:tv', (politicianSlug) => {
      socket.join(`tv:${politicianSlug}`);
      console.log(`Client ${socket.id} joined TV room: ${politicianSlug}`);

      // Store client info
      connectedClients.set(socket.id, { politicianSlug, type: 'tv' });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      connectedClients.delete(socket.id);
    });
  });

  // Function to emit events to politician rooms
  const emitToPolitician = (politicianSlug, event, data) => {
    io.to(`politician:${politicianSlug}`).emit(event, data);
  };

  // Function to emit events to TV rooms
  const emitToTV = (politicianSlug, event, data) => {
    io.to(`tv:${politicianSlug}`).emit(event, data);
  };

  return {
    io,
    emitToPolitician,
    emitToTV
  };
};

module.exports = setupSocketIO;