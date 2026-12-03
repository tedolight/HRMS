import mysql from 'mysql2/promise';
import 'dotenv/config';

export const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hrms_hadiya_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  charset: 'utf8mb4',
};

let pool = null;
let isConnected = false;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
}

/**
 * Initializes and tests the MySQL database connection.
 * Automatically attempts to create the database if it doesn't already exist.
 */
export async function connectDB() {
  console.log(`[Database] Connecting to MySQL at ${dbConfig.host}:${dbConfig.port} as user "${dbConfig.user}" to database "${dbConfig.database}"...`);

  try {
    // 1. First try connecting directly to the configured database
    const dbPool = getPool();
    let connection;
    try {
      connection = await dbPool.getConnection();
      await connection.ping();
      connection.release();

      isConnected = true;
      console.log(`[Database] MySQL connected successfully! Using database "${dbConfig.database}".`);
      return { success: true, connected: true, database: dbConfig.database };
    } catch (directErr) {
      // If error is that the database doesn't exist yet, attempt to create it (if user has privilege)
      if (directErr.code === 'ER_BAD_DB_ERROR') {
        console.log(`[Database] Database "${dbConfig.database}" does not exist yet. Attempting creation...`);
        const adminConn = await mysql.createConnection({
          host: dbConfig.host,
          port: dbConfig.port,
          user: dbConfig.user,
          password: dbConfig.password,
        });
        await adminConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
        await adminConn.end();

        // Retry connection
        connection = await dbPool.getConnection();
        await connection.ping();
        connection.release();

        isConnected = true;
        console.log(`[Database] MySQL connected successfully after creating database "${dbConfig.database}".`);
        return { success: true, connected: true, database: dbConfig.database };
      }
      throw directErr;
    }
  } catch (err) {
    isConnected = false;
    console.warn(`[Database Warning] Could not connect to MySQL (${err.code || err.message}).`);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.warn(`[Database Tip] Access denied for user "${dbConfig.user}". Please verify username/password in "server/.env" or create user in MySQL.`);
    }
    return { success: false, connected: false, error: err.message, code: err.code };
  }
}

export async function testConnection() {
  return await connectDB();
}

export function isDbConnected() {
  return isConnected;
}

/**
 * Helper to run parameterized queries on the pool
 */
export async function query(sql, params = []) {
  const p = getPool();
  const [results] = await p.query(sql, params);
  return results;
}

export default getPool();
