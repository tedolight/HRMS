import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { corsOptions } from './src/config/cors.js';
import { STAFF_ROLES } from './src/config/constants.js';
import clientRoutes from './src/routes/client/index.js';
import adminRoutes from './src/routes/admin/index.js';
import employeeRoutes from './src/routes/employee/index.js';
import authRoutes from './src/routes/auth/auth.routes.js';
import { getNotifications, markRead } from './src/controllers/employee/notification.controller.js';
import { verifyToken } from './src/middlewares/auth/verifyToken.middleware.js';
import { checkRole } from './src/middlewares/auth/checkRole.middleware.js';
import { sanitizeInputs } from './src/middlewares/common/security.middleware.js';
import { errorHandler } from './src/middlewares/common/error.middleware.js';
import { sendError } from './src/utils/apiResponse.js';
import { connectDB, isDbConnected, dbConfig } from './src/config/db.js';
import { ensureSchemaReady } from './src/database/schemaBootstrapper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use(cors(corsOptions));
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(sanitizeInputs);

// Static uploaded assets (employee photos, candidate resumes)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health Check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Hadiya Zone Science & Technology Department Backend',
    version: '2.0.0',
    storage: 'mysql-relational',
    database: {
      connected: isDbConnected(),
      host: dbConfig.host,
      port: dbConfig.port,
      name: dbConfig.database,
    },
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health/db', async (_req, res) => {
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

app.get('/', (_req, res) => {
  res.redirect('/api/client');
});

// Mount Portal Backend APIs
app.use('/api/auth', authRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/admin', adminRoutes);

// Direct Notifications (Staff only)
app.get('/api/notifications', verifyToken, checkRole(...STAFF_ROLES), getNotifications);
app.put('/api/notifications/:id/read', verifyToken, checkRole(...STAFF_ROLES), markRead);

// 404 Handler
app.use((req, res) => {
  sendError(res, `Route "${req.method} ${req.originalUrl}" not found.`, 404);
});

// Global Error Handler
app.use(errorHandler);

export async function ensureBackendInitialized() {
  await connectDB();
  await ensureSchemaReady();
}

const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMainModule) {
  ensureBackendInitialized()
    .then(() => {
      const server = app.listen(port, () => {
        console.log(`[HRMS Backend] Server listening on port ${port} (MySQL relational schema)`);
      });

      server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          console.error(`[Server Error] Port ${port} is already in use by another process.`);
        } else {
          console.error('[Server Error]:', err);
        }
      });
    })
    .catch((err) => {
      console.error('[Server Startup Error]:', err);
    });
}

export default app;
