const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://localhost:5177',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:5175',
  'http://127.0.0.1:5176',
  'http://127.0.0.1:5177',
];

export const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : DEFAULT_ALLOWED_ORIGINS;

export const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser clients (curl, server-to-server, mobile) with no Origin header
    if (!origin) {
      return callback(null, true);
    }
    const isLocalDev =
      process.env.NODE_ENV !== 'production' &&
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

    if (isLocalDev || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    const err = new Error(`Origin "${origin}" is not allowed by CORS policy.`);
    err.status = 403;
    return callback(err, false);
  },
  credentials: true,
};
