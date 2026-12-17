import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import clientRoutes from './src/routes/client/index.js';
import adminRoutes from './src/routes/admin/index.js';
import employeeRoutes from './src/routes/employee/index.js';
import { requireSession } from './src/services/auth/session.js';
import authRoutes from './src/routes/auth/auth.routes.js';
import { getNotifications, markRead } from './src/controllers/employee/notification.controller.js';
import { sendError } from './src/utils/apiResponse.js';
import { closePool, connectDB, databaseErrorHint, isDbConnected, dbConfig } from './src/config/db.js';
import { getJwtConfig } from './src/config/jwt.js';
import { dataStore } from './src/models/dataStore.js';
import { ensureSchemaReady } from './src/database/schemaBootstrapper.js';
import { ensureFirstAdmin } from './src/database/seed.js';

const app = express();
const port = Number(process.env.PORT || 3000);

const allowedOrigins = (
  process.env.CORS_ORIGIN ??
  'http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:5176,http://localhost:5177,http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:5175'
)
  .split(',')
  .map((origin) => origin.trim());

function trustedOrigin(origin) {
  return !origin || allowedOrigins.includes(origin) ||
    (process.env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
}

app.use((req, res, next) => {
  if (!trustedOrigin(req.headers.origin)) return sendError(res, 'Origin is not allowed.', 403);
  next();
});

app.use(cors({
  origin: (origin, callback) => callback(null, trustedOrigin(origin)),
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
app.use('/api', async (_req, _res, next) => dataStore.withSnapshot(next));
app.use('/api/auth', authRoutes);
app.use('/api/employee', requireSession('employee'), employeeRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/admin', adminRoutes);

// Direct Notifications (Used by notificationService)
app.get('/api/notifications', requireSession('employee'), getNotifications);
app.put('/api/notifications/:id/read', requireSession('employee'), markRead);

// 404 Handler
app.use((req, res) => {
  sendError(res, `Route "${req.method} ${req.originalUrl}" not found on Client Backend.`, 404);
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Client Backend Error]:', err);
  sendError(res, err.message || 'Internal Server Error', err.status || 500);
});

export async function ensureBackendInitialized() {
  getJwtConfig();
  await ensureSchemaReady();
  const database = await connectDB();
  if (!database.connected) throw Object.assign(new Error(database.error), { code: database.code });
  await dataStore.withSnapshot(() => { });
  await ensureFirstAdmin();
}

const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMainModule) {
  try {
    console.log(`[Database] Preparing MariaDB at ${dbConfig.host}:${dbConfig.port}…`);
    await ensureBackendInitialized();

    const server = app.listen(port);
    await once(server, 'listening');
    console.log(`[Database] ${dbConfig.database} is ready.`);
    console.log(`[HRMS Backend] http://localhost:${server.address().port}`);

    async function stop() {
      await new Promise((resolve) => server.close(resolve));
      await closePool();
    }

    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
  } catch (error) {
    const message = error.code === 'EADDRINUSE'
      ? `Port ${port} is already in use. Stop the other backend and start HRMS again.`
      : error.message;
    console.error('[Startup]', message);
    const hint = databaseErrorHint(error);
    if (hint) console.error(hint);
    await closePool();
    process.exitCode = 1;
  }
}

export default app;
