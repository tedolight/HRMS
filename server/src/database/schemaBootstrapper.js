import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import {
  DEFAULT_DATABASE,
  dbConfig,
  openSchemaConnection,
  useSchemaDatabase,
} from "../config/db.js";
import { importPortalRecords } from "./portalRecords.js";
import { readLegacyStore } from "../models/dataStore.js";

const migration = "admin-accounts-from-json";
const gradesMigration = "job-grades-from-json";
const bcryptHash = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
const separateDatabase = "hrms_hadiya_db_new";
const expectedColumns = {
  employees: [
    "id",
    "name",
    "email",
    "department",
    "grade",
    "basic_salary",
    "status",
    "hired_date",
    "qualification",
  ],
  departments: [
    "id",
    "name",
    "code",
    "icon",
    "description",
    "functions",
    "programmes",
  ],
  job_grades: ["id", "name", "salary"],
};

async function chooseDatabase(connection) {
  const preferred = dbConfig.database;
  const canChooseSeparate =
    !process.env.DB_NAME && preferred === DEFAULT_DATABASE;
  const candidates = canChooseSeparate
    ? [preferred, separateDatabase]
    : [preferred];
  const [metadata] = await connection.execute(
    `SELECT s.SCHEMA_NAME AS databaseName, c.TABLE_NAME AS tableName, c.COLUMN_NAME AS columnName
     FROM information_schema.SCHEMATA s
     LEFT JOIN information_schema.COLUMNS c ON c.TABLE_SCHEMA = s.SCHEMA_NAME
       AND c.TABLE_NAME IN ('employees', 'departments', 'job_grades')
     WHERE s.SCHEMA_NAME IN (?, ?)`,
    [preferred, candidates.at(-1)],
  );

  const rowsFor = (name) =>
    metadata.filter(
      (row) => row.databaseName.toLowerCase() === name.toLowerCase(),
    );

  // If the separate database already belongs to this project, keep using it even if the other database was removed.
  if (
    canChooseSeparate &&
    !rowsFor(preferred).length &&
    rowsFor(separateDatabase).length
  ) {
    candidates.reverse();
  }

  for (const candidate of candidates) {
    const rows = rowsFor(candidate);
    const compatible = Object.entries(expectedColumns).every(
      ([table, required]) => {
        const columns = rows
          .filter((row) => row.tableName === table)
          .map((row) => row.columnName);
        return (
          !columns.length ||
          required.every((column) => columns.includes(column))
        );
      },
    );
    if (compatible) return candidate;
  }

  throw new Error(
    `The database for this HRMS uses an incompatible schema. Set DB_NAME to a database created by this project.`,
  );
}

async function migrateAdmins(connection) {
  const [columns] = await connection.query("SHOW COLUMNS FROM admin_users");
  if (columns.some((column) => column.Field === "password")) {
    const [rows] = await connection.query("SELECT password FROM admin_users");
    if (rows.some((row) => !bcryptHash.test(row.password))) {
      throw new Error(
        "The old admin_users table contains an invalid password hash. Back up and fix those rows before migrating.",
      );
    }
    await connection.query(
      "ALTER TABLE admin_users CHANGE COLUMN password password_hash VARCHAR(255) NOT NULL, " +
        "MODIFY COLUMN email VARCHAR(254) NOT NULL, ADD COLUMN contact_email VARCHAR(254), " +
        "ADD COLUMN phone VARCHAR(40), ADD COLUMN password_changed_at VARCHAR(64)",
    );
  }

  await connection.beginTransaction();
  try {
    try {
      await connection.execute(
        "INSERT INTO schema_migrations (name) VALUES (?)",
        [migration],
      );
    } catch (error) {
      if (error.code !== "ER_DUP_ENTRY") throw error;
      await connection.rollback();
      return 0;
    }

    let admins;
    try {
      const raw = readFileSync(
        new URL("../../data/store.json", import.meta.url),
        "utf8",
      );
      admins = JSON.parse(raw).adminUsers ?? [];
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      admins = [];
    }

    let added = 0;
    for (const admin of admins) {
      const passwordHash =
        admin.passwordHash ||
        (admin.password && (await bcrypt.hash(admin.password, 12)));
      if (!bcryptHash.test(passwordHash))
        throw new Error(
          "The JSON store contains an admin without a valid password hash.",
        );
      try {
        await connection.execute(
          "INSERT INTO admin_users (id, name, email, password_hash, role, department, contact_email, phone, password_changed_at) " +
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [
            admin.id,
            admin.name,
            admin.email.trim().toLowerCase(),
            passwordHash,
            admin.role ?? null,
            admin.department ?? null,
            admin.contactEmail ?? null,
            admin.phone ?? null,
            admin.passwordChangedAt ?? null,
          ],
        );
        added++;
      } catch (error) {
        if (error.code !== "ER_DUP_ENTRY") throw error;
      }
    }
    await connection.commit();
    return added;
  } catch (error) {
    await connection.rollback();
    throw error;
  }
}

async function migrateJobGrades(connection, grades) {
  const [columns] = await connection.query("SHOW COLUMNS FROM job_grades");
  const [nameIndex] = await connection.query(
    "SHOW INDEX FROM job_grades WHERE Key_name = 'name' AND Column_name = 'name' AND Non_unique = 0",
  );
  const changes = [];
  if (nameIndex.length) changes.push("DROP INDEX name");
  if (!columns.some(({ Field }) => Field === "display_order")) {
    changes.push(
      "ADD COLUMN display_order BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE",
    );
  }
  if (!columns.some(({ Field }) => Field === "numeric_id")) {
    changes.push("ADD COLUMN numeric_id TINYINT(1) NOT NULL DEFAULT 0");
  }
  if (changes.length)
    await connection.query(`ALTER TABLE job_grades ${changes.join(", ")}`);

  await connection.beginTransaction();
  try {
    const migratedIds = new Set();
    for (const { id, name, salary } of grades) {
      const key = String(id ?? "");
      if (!key || migratedIds.has(key.toLowerCase())) {
        throw new Error(
          "Existing job grades must have distinct IDs before they can be imported.",
        );
      }
      migratedIds.add(key.toLowerCase());
      await connection.execute(
        `INSERT INTO job_grades (id, name, salary, numeric_id)
         VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE
         name = VALUES(name), salary = VALUES(salary), numeric_id = VALUES(numeric_id)`,
        [key, name, Number(salary), Number(typeof id === "number")],
      );
    }
    await connection.execute(
      "INSERT INTO schema_migrations (name) VALUES (?)",
      [gradesMigration],
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  }
}

async function prepareSchema({ adminsOnly = false } = {}) {
  const connection = await openSchemaConnection();
  try {
    const previous = dbConfig.database;
    const database = await chooseDatabase(connection);
    await useSchemaDatabase(connection, database);
    if (database !== previous)
      console.log(`[Database] Using ${database} for this HRMS installation.`);

    const lockName =
      "hrms-schema-" +
      createHash("sha256").update(database).digest("hex").slice(0, 40);
    const [[lock]] = await connection.execute(
      "SELECT GET_LOCK(?, 20) AS acquired",
      [lockName],
    );
    if (Number(lock?.acquired) !== 1) {
      throw new Error(
        "Another HRMS process is preparing this database. Wait for it to finish and retry.",
      );
    }

    await connection.query(
      readFileSync(new URL("./schema.sql", import.meta.url), "utf8"),
    );
    const imported = await migrateAdmins(connection);
    if (imported)
      console.log(`[Database] Imported ${imported} existing admin accounts.`);
    if (adminsOnly) return;

    let legacy;
    const legacyData = () => (legacy ??= readLegacyStore());
    const [[gradesMigrated]] = await connection.execute(
      "SELECT 1 FROM schema_migrations WHERE name = ?",
      [gradesMigration],
    );
    if (!gradesMigrated)
      await migrateJobGrades(connection, legacyData().grades || []);
    await importPortalRecords(connection, legacyData);
  } finally {
    // Closing the connection also releases its schema lock.
    await connection.end();
  }
}

let bootstrapPromise;

export function ensureSchemaReady(options = {}) {
  if (options.adminsOnly) return prepareSchema(options);
  bootstrapPromise ??= prepareSchema().catch((error) => {
    bootstrapPromise = undefined;
    throw error;
  });
  return bootstrapPromise;
}
