#!/bin/bash

# JanPulse Startup Script

echo "Starting JanPulse Development Environment..."

# Start the server in the background
echo "Starting server..."
cd server
npm run dev > server.log 2>&1 &
SERVER_PID=$!
cd ..

# Start the client in the background
echo "Starting client..."
cd client
npm run dev > client.log 2>&1 &
CLIENT_PID=$!
cd ..

echo "Server PID: $SERVER_PID"
echo "Client PID: $CLIENT_PID"

echo "JanPulse is now running!"
echo "Server: http://localhost:3001"
echo "Client: http://localhost:5173"

# Function to stop both processes
cleanup() {
  echo "Stopping JanPulse..."
  kill $SERVER_PID $CLIENT_PID 2>/dev/null
  echo "JanPulse stopped."
  exit 0
}

# Trap Ctrl+C to stop both processes
trap cleanup INT

# Wait for both processes
wait $SERVER_PID $CLIENT_PID