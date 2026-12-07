import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import 'dotenv/config';
import { dbConfig } from '../config/db.js';
import { ensureSchemaReady } from './schemaBootstrapper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  console.log('----------------------------------------------------');
  console.log('[HRMS Database Migration] Starting schema migration...');
  console.log(`[HRMS Database Migration] Target: ${dbConfig.user}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`);
  console.log('----------------------------------------------------');

  let connection;
  try {
    try {
      connection = await mysql.createConnection({
        host: dbConfig.host,
        port: dbConfig.port,
        user: dbConfig.user,
        password: dbConfig.password,
        database: dbConfig.database,
        multipleStatements: true,
      });
    } catch (directErr) {
      if (directErr.code === 'ER_BAD_DB_ERROR') {
        connection = await mysql.createConnection({
          host: dbConfig.host,
          port: dbConfig.port,
          user: dbConfig.user,
          password: dbConfig.password,
          multipleStatements: true,
        });
        await connection.query(
          `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
        );
        await connection.changeUser({ database: dbConfig.database });
      } else {
        throw directErr;
      }
    }

    const schemaPath = path.join(__dirname, 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      await connection.query(sql);
      console.log('[Migration] Applied relational schema.sql.');
    }
    await connection.end();
    connection = null;

    await ensureSchemaReady();
    console.log('[Migration] Relational schema verified & legacy data migrated.');
    process.exit(0);
  } catch (error) {
    console.error('[Migration Error]:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
}

runMigration();
