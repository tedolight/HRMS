import mysql from "mysql2/promise";
import './env.js';

export const DEFAULT_DATABASE = "hrms_hadiya_db";

export const dbConfig = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || DEFAULT_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  charset: "utf8mb4",
  dateStrings: true,
  supportBigNumbers: true,
  bigNumberStrings: true,
};

let pool = null;
let isConnected = false;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
}

export function openSchemaConnection() {
  const { host, port, user, password, charset } = dbConfig;
  return mysql.createConnection({ host, port, user, password, charset, dateStrings: true, multipleStatements: true });
}

export async function useSchemaDatabase(connection, database) {
  const identifier = mysql.escapeId(database, true);
  try {
    await connection.query(`USE ${identifier}`);
  } catch (error) {
    if (error.code !== "ER_BAD_DB_ERROR") throw error;
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS ${identifier} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    await connection.query(`USE ${identifier}`);
  }

  if (dbConfig.database !== database) {
    await closePool();
    dbConfig.database = database;
  }
}

/**
 * Initializes and tests the MySQL database connection.
 * Automatically attempts to create the database if it doesn't already exist.
 */
export async function connectDB() {
  let connection;
  try {
    try {
      connection = await getPool().getConnection();
    } catch (error) {
      if (error.code !== "ER_BAD_DB_ERROR") throw error;
      const schemaConnection = await openSchemaConnection();
      try {
        await useSchemaDatabase(schemaConnection, dbConfig.database);
      } finally {
        await schemaConnection.end();
      }
      connection = await getPool().getConnection();
    }

    await connection.ping();
    isConnected = true;
    return { success: true, connected: true, database: dbConfig.database };
  } catch (err) {
    isConnected = false;
    return {
      success: false,
      connected: false,
      error: err.message,
      code: err.code,
    };
  } finally {
    connection?.release();
  }
}

export async function closePool() {
  const activePool = pool;
  pool = null;
  isConnected = false;
  await activePool?.end();
}

export function databaseErrorHint(error) {
  switch (error.code) {
    case "ECONNREFUSED":
    case "ETIMEDOUT":
      return `Start MySQL in XAMPP and check that it is listening on ${dbConfig.host}:${dbConfig.port}.`;
    case "ER_ACCESS_DENIED_ERROR":
    case "ER_DBACCESS_DENIED_ERROR":
      return "Check the MariaDB credentials and database permissions. DB_USER and DB_PASSWORD can be set in the terminal.";
    case "ER_BAD_FIELD_ERROR":
    case "ER_NO_DEFAULT_FOR_FIELD":
      return "Check that DB_NAME points to the database for this HRMS project.";
    default:
      return "";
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
