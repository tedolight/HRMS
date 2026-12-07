import mysql from 'mysql2/promise';
import 'dotenv/config';

export const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hrms_hadiya_db',
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  charset: 'utf8mb4',
  dateStrings: true,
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
  try {
    const dbPool = getPool();
    let connection;
    try {
      connection = await dbPool.getConnection();
      await connection.ping();
      connection.release();

      isConnected = true;
      return { success: true, connected: true, database: dbConfig.database };
    } catch (directErr) {
      if (directErr.code === 'ER_BAD_DB_ERROR') {
        const adminConn = await mysql.createConnection({
          host: dbConfig.host,
          port: dbConfig.port,
          user: dbConfig.user,
          password: dbConfig.password,
        });
        await adminConn.query(
          `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
        );
        await adminConn.end();

        connection = await dbPool.getConnection();
        await connection.ping();
        connection.release();

        isConnected = true;
        return { success: true, connected: true, database: dbConfig.database };
      }
      throw directErr;
    }
  } catch (err) {
    isConnected = false;
    console.warn(`[Database Warning] Could not connect to MySQL (${err.code || err.message}).`);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.warn(
        `[Database Tip] Access denied for user "${dbConfig.user}". Verify credentials in HRMS/server/.env.`
      );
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
 * Execute a parameterized SQL query against the MySQL pool (or provided connection).
 */
export async function query(sql, params = [], conn = null) {
  const executor = conn || getPool();
  const [results] = await executor.query(sql, params);
  return results;
}

/**
 * Fetch a single row or null.
 */
export async function queryOne(sql, params = [], conn = null) {
  const rows = await query(sql, params, conn);
  return Array.isArray(rows) ? rows[0] || null : null;
}

/**
 * Execute work inside a MySQL transaction with automatic commit/rollback.
 */
export async function withTransaction(fn) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function closePool() {
  if (pool) {
    const p = pool;
    pool = null;
    isConnected = false;
    await p.end();
  }
}

export default getPool();
