import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_MESSAGING_URL || 'http://localhost:5002'; // Pointing to our Messaging Service port

export const initSocket = (token: string): Socket => {
  return io(SOCKET_URL, {
    auth: {
      token // Pass our JWT token for microservice handshake verification
    },
    autoConnect: false // Don't connect automatically until explicitly told
  });
};