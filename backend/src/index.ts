import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';

import { config } from './config/index.js';
import { apiRateLimiter } from './middleware/rateLimit.middleware.js';
import { setupChatHandlers } from './socket/chat.handler.js';
import { setupGroupHandlers } from './socket/group.handler.js';

import authRoutes from './routes/auth.routes.js';
import chatRoutes from './routes/chat.routes.js';
import volunteerRoutes from './routes/volunteer.routes.js';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: config.cors.origin,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.use(helmet({
  contentSecurityPolicy: false,
}));
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}));
app.use(express.json());
app.use(apiRateLimiter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/volunteer', volunteerRoutes);

setupChatHandlers(io);
setupGroupHandlers(io);

io.on('connection', (socket) => {
  console.log('WebSocket connected:', socket.id);
});

const PORT = config.port;

httpServer.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🕊️  Sanando Juntos API Server                           ║
║                                                           ║
║   Server running on port ${PORT}                            ║
║   Environment: ${config.nodeEnv}                            ║
║                                                           ║
║   Endpoints:                                               ║
║   • REST API: /api/*                                      ║
║   • WebSocket: ws://localhost:${PORT}                       ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

export { app, httpServer, io };
