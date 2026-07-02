import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeSocketHandlers } from './sockets/socketHandler.js';
import { connectDB } from '../config/database.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Socket.IO setup with CORS
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? false 
      : ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  },
});

// Connect to MongoDB
connectDB();

// Initialize Socket.IO handlers
initializeSocketHandlers(io);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Arena Nexus server is running' });
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`🎮 Arena Nexus server running on port ${PORT}`);
  console.log(`📡 Socket.IO ready for connections`);
});

export { io };
