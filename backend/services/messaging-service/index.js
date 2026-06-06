import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
app.use(cors());

const server = createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

const PORT = process.env.MESSAGING_SERVICE_PORT || 5002;

// MongoDB Connection for saving chat history
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('💬 Messaging Service connected to MongoDB'))
  .catch(err => console.error(err));

const messageSchema = new mongoose.Schema({
  room: String,
  sender: String,
  message: String,
  timestamp: { type: Date, default: Date.now }
});
const Message = mongoose.model('Message', messageSchema);

// Socket.IO JWT Authentication Middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error("Authentication error: Token missing"));
  
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return next(new Error("Authentication error: Invalid token"));
    socket.user = decoded;
    next();
  });
});

io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.user.username} (${socket.id})`);

  // Join a specific group chat room
  socket.on('join_room', async (room) => {
    socket.join(room);
    console.log(`👤 ${socket.user.username} joined room: ${room}`);

    // Fetch and send chat history to the newly joined user
    const history = await Message.find({ room }).sort({ timestamp: 1 }).limit(50);
    socket.emit('chat_history', history);
  });

  // Handle incoming messages
  socket.on('send_message', async (data) => {
    const { room, message } = data;
    
    const newMessage = new Message({
      room,
      sender: socket.user.username,
      message
    });
    await newMessage.save();

    // Broadcast the message to everyone in the room
    io.to(room).emit('receive_message', {
      room,
      sender: socket.user.username,
      message,
      timestamp: newMessage.timestamp
    });
  });

  socket.on('disconnect', () => {
    console.log(`❌ User disconnected: ${socket.user.username}`);
  });
});

server.listen(PORT, () => console.log(`🚀 Messaging Server running on port ${PORT}`));