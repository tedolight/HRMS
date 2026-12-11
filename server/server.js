import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import clientRoutes from './src/routes/client/index.js';
import adminRoutes from './src/routes/admin/index.js';
import employeeRoutes from './src/routes/employee/index.js';
import authRoutes from './src/routes/auth/auth.routes.js';
import { getNotifications, markRead } from './src/controllers/employee/notification.controller.js';
import { sendError } from './src/utils/apiResponse.js';
import { connectDB, isDbConnected, dbConfig } from './src/config/db.js';

const app = express();
const port = process.env.PORT || 3000;

const allowedOrigins = (
  process.env.CORS_ORIGIN ??
  'http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:5176,http://localhost:5177,http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:5175'
)
  .split(',')
  .map((origin) => origin.trim());

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, server-to-server) or localhost ports
    if (!origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
}));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ extended: true, limit: '30mb' }));

// Health Check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Hadiya Zone Science & Technology Department Client Backend',
    version: '1.0.0',
    database: {
      connected: isDbConnected(),
      host: dbConfig.host,
      port: dbConfig.port,
      name: dbConfig.database,
    },
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health/db', async (req, res) => {
  const result = await connectDB();
  res.json({
    service: 'HRMS MySQL Database Check',
    connected: isDbConnected(),
    config: {
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      database: dbConfig.database,
    },
    result,
  });
});

// Root welcome / redirect to API documentation
app.get('/', (req, res) => {
  res.redirect('/api/client');
});

// Mount Portal Backend APIs
app.use('/api/auth', authRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/admin', adminRoutes);

// Direct Notifications (Used by notificationService)
app.get('/api/notifications', getNotifications);
app.put('/api/notifications/:id/read', markRead);

// 404 Handler
app.use((req, res) => {
  sendError(res, `Route "${req.method} ${req.originalUrl}" not found on Client Backend.`, 404);
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Client Backend Error]:', err);
  sendError(res, err.message || 'Internal Server Error', err.status || 500);
});

const server = app.listen(port, async () => {
  console.log(`[HRMS Client Backend] Server listening on port ${port}`);
  console.log(`[HRMS Client Backend] Client endpoints available at http://localhost:${port}/api/client`);

  // Attempt MySQL database connection
  await connectDB();
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[Server Error] Port ${port} is already in use by another process. Retrying on port ${Number(port) + 1}...`);
  } else {
    console.error('[Server Error]:', err);
  }
});
