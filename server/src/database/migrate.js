import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import 'dotenv/config';
import { dbConfig } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  console.log('----------------------------------------------------');
  console.log('[HRMS Database Migration] Starting migration process...');
  console.log(`[HRMS Database Migration] Host: ${dbConfig.host}:${dbConfig.port}`);
  console.log(`[HRMS Database Migration] User: ${dbConfig.user}`);
  console.log(`[HRMS Database Migration] Target Database: ${dbConfig.database}`);
  console.log('----------------------------------------------------');

  let connection;
  try {
    // 1. First try connecting directly to the target database
    try {
      connection = await mysql.createConnection({
        host: dbConfig.host,
        port: dbConfig.port,
        user: dbConfig.user,
        password: dbConfig.password,
        database: dbConfig.database,
        multipleStatements: true,
      });
      console.log(`[1/4] Connected directly to database "${dbConfig.database}".`);
    } catch (directErr) {
      if (directErr.code === 'ER_BAD_DB_ERROR') {
        console.log(`[1/4] Database "${dbConfig.database}" does not exist yet. Attempting creation...`);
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
        console.log(`[1/4] Database "${dbConfig.database}" created successfully.`);
      } else {
        throw directErr;
      }
    }

    // 2. Read and apply schema.sql
    console.log('[2/4] Applying schema.sql tables...');
    const schemaPath = path.join(__dirname, 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      await connection.query(sql);
      console.log('[2/4] All schema tables created/verified successfully.');
    } else {
      console.warn('[2/4] schema.sql not found, skipping table definitions.');
    }

    // 3. Seed initial data from store.json if available
    console.log('[3/4] Checking and seeding initial datasets from store.json...');
    const storePath = path.join(__dirname, '../../data/store.json');
    if (fs.existsSync(storePath)) {
      const raw = fs.readFileSync(storePath, 'utf8');
      const store = JSON.parse(raw);

      // Seed Departments
      if (Array.isArray(store.departments) && store.departments.length > 0) {
        for (const d of store.departments) {
          await connection.query(
            `INSERT INTO departments (id, name, code, icon, description, functions, programmes)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description);`,
            [
              d.id, d.name, d.code || null, d.icon || null, d.description || null,
              JSON.stringify(d.functions || []), JSON.stringify(d.programmes || [])
            ]
          );
        }
        console.log(`   Seeded ${store.departments.length} departments.`);
      }

      // Seed Vacancies
      if (Array.isArray(store.vacancies) && store.vacancies.length > 0) {
        for (const v of store.vacancies) {
          await connection.query(
            `INSERT INTO vacancies (id, title, department, department_id, type, level, positions, deadline, status, description, requirements, posted_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE title = VALUES(title), status = VALUES(status);`,
            [
              v.id,
              v.title,
              v.department || '',
              v.departmentId || null,
              v.type || 'Full Time',
              v.level || 'Professional',
              v.positions || 1,
              v.deadline || null,
              v.status || 'OPEN',
              v.description || '',
              JSON.stringify(v.requirements || []),
              v.postedAt || new Date(),
            ]
          );
        }
        console.log(`   Seeded ${store.vacancies.length} vacancies.`);
      }

      // Seed Services
      if (Array.isArray(store.services) && store.services.length > 0) {
        for (const s of store.services) {
          await connection.query(
            `INSERT INTO services (id, name, category, timeframe, description, requirements, steps)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description);`,
            [
              s.id, s.name, s.category || 'General', s.timeframe || 'Immediate',
              s.description || '',
              JSON.stringify(s.requirements || []),
              JSON.stringify(s.steps || [])
            ]
          );
        }
        console.log(`   Seeded ${store.services.length} services.`);
      }

      // Seed Documents
      if (Array.isArray(store.documents) && store.documents.length > 0) {
        for (const doc of store.documents) {
          await connection.query(
            `INSERT INTO documents (id, name, category, type, size, date, description)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE name = VALUES(name);`,
            [
              doc.id, doc.title || doc.name, doc.category || 'General',
              doc.type || 'PDF', doc.fileSize || doc.size || '100 KB',
              doc.year || doc.date || '2026', doc.description || ''
            ]
          );
        }
        console.log(`   Seeded ${store.documents.length} documents.`);
      }

      // Seed News
      const newsItems = store.news || store.announcements || [];
      if (Array.isArray(newsItems) && newsItems.length > 0) {
        for (const a of newsItems) {
          await connection.query(
            `INSERT INTO news (id, title, category, date, author, excerpt, content, read_time)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE title = VALUES(title);`,
            [
              a.id, a.title, a.category || 'Announcement',
              a.date || '2026-10-22', a.author || 'Admin',
              a.excerpt || '',
              JSON.stringify(a.content || []),
              a.readTime || '2 min'
            ]
          );
        }
        console.log(`   Seeded ${newsItems.length} news articles.`);
      }
    }

    console.log('[4/4] Migration and seeding complete!');
    console.log('----------------------------------------------------');
    console.log('Database is ready for full operation.');
  } catch (error) {
    console.error('[Migration Error]:', error.message);
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('[Action Required]: Please check your MySQL root password in server/.env under DB_PASSWORD=...');
    }
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

runMigration();
