import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const useSocket = (politicianSlug) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!politicianSlug) return;

    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';
    const newSocket = io(SOCKET_URL, {
      transports: ['polling', 'websocket'],
    });

    newSocket.on('connect', () => {
      setConnected(true);
      newSocket.emit('join:politician', politicianSlug);
    });

    newSocket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [politicianSlug]);

  return { socket, connected };
};

export default useSocket;