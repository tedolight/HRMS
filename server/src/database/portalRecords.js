import { isDeepStrictEqual } from "node:util";
import { createHash } from "node:crypto";
import { getPool } from "../config/db.js";
import {
  decodeRow,
  employeeColumns,
  encodeRow,
  parseJson,
  portalTables,
} from "./portalTables.js";

const settingsKeys = ["settings", "leaveSettings", "payrollPolicy"];
const identifier = (name) => `\`${name}\``;
const tables = Object.entries(portalTables);
const growthTables = tables.filter(([property]) => property === "rewards" || property === "discipline");
const recordColumns = {
  portal_order: "BIGINT UNSIGNED NULL",
  portal_details: "JSON NULL",
};
const chunkSize = 60 * 1024;
const emptyJsonValues = {
  portal_details: "{}",
  value_data: "null",
  rows_data: "[]",
  policy_data: null,
  requirements: null,
  steps: null,
  programmes: null,
  functions: null,
  content: null,
};
let cached;

export async function ensurePortalColumns(connection) {
  for (const [property, { name }] of tables) {
    const [existing] = await connection.query(
      `SHOW COLUMNS FROM ${identifier(name)}`,
    );
    const columns =
      property === "employees"
        ? { ...recordColumns, ...employeeColumns }
        : recordColumns;
    const additions = Object.entries(columns).filter(
      ([key]) => !existing.some((column) => column.Field === key),
    );
    if (additions.length) {
      await connection.query(
        `ALTER TABLE ${identifier(name)} ${additions
          .map(([key, type]) => `ADD COLUMN ${identifier(key)} ${type}`)
          .join(", ")}`,
      );
    }
  }
}

const normalizedKey = (key) =>
  JSON.stringify(
    key.map((part) => (typeof part === "string" ? part.toLowerCase() : part)),
  );
const rowKey = (key) =>
  createHash("sha256").update(normalizedKey(key)).digest("hex");

async function deleteChunks(connection, table, key) {
  await connection.execute(
    "DELETE FROM portal_record_chunks WHERE table_name = ? AND row_key = ?",
    [table, rowKey(key)],
  );
}

async function saveChunks(connection, table, key, row) {
  await deleteChunks(connection, table, key);
  const values = { ...row };
  for (const [column, value] of Object.entries(row)) {
    if (typeof value !== "string" || Buffer.byteLength(value) <= chunkSize)
      continue;
    const contents = Buffer.from(value);
    const keyHash = rowKey(key);
    for (
      let offset = 0, part = 0;
      offset < contents.length;
      offset += chunkSize, part += 1
    ) {
      await connection.execute(
        "INSERT INTO portal_record_chunks (table_name, row_key, column_name, part_index, contents) VALUES (?, ?, ?, ?, ?)",
        [
          table,
          keyHash,
          column,
          part,
          contents.subarray(offset, offset + chunkSize),
        ],
      );
    }
    values[column] = Object.hasOwn(emptyJsonValues, column)
      ? emptyJsonValues[column]
      : "";
  }
  return values;
}

function keyColumnsFor(model) {
  return model.singleton
    ? ["id"]
    : model.key.map((key) => model.fields[key].column);
}

function recordMap(model, value) {
  const records = model.singleton ? (value ? [value] : []) : (value ?? []);
  const result = new Map();
  const keyColumns = keyColumnsFor(model);
  for (const [index, record] of records.entries()) {
    const row = encodeRow(model, record, records.length - index);
    const key = keyColumns.map((column) => row[column]);
    const keyText = normalizedKey(key);
    if (
      key.some((part) => part == null || part === "") ||
      result.has(keyText)
    ) {
      throw Object.assign(
        new Error(`Each record in ${model.name} needs a distinct identifier.`),
        { status: 409 },
      );
    }
    result.set(keyText, { key, row });
  }
  return { keyColumns, result };
}

async function writeRecords(connection, model, before, after) {
  const { keyColumns, result: previous } = recordMap(model, before);
  const { result: updated } = recordMap(model, after);
  const table = identifier(model.name);
  const where = keyColumns
    .map((column) => `${identifier(column)} = ?`)
    .join(" AND ");

  for (const [key, entry] of previous) {
    if (!updated.has(key)) {
      await deleteChunks(connection, model.name, entry.key);
      await connection.execute(
        `DELETE FROM ${table} WHERE ${where}`,
        entry.key,
      );
    }
  }
  for (const [key, { key: params, row }] of updated) {
    if (isDeepStrictEqual(previous.get(key)?.row, row)) continue;
    const values = await saveChunks(connection, model.name, params, row);
    const fields = Object.keys(values).filter(
      (column) => !keyColumns.includes(column),
    );
    const [result] = await connection.execute(
      `UPDATE ${table} SET ${fields.map((column) => `${identifier(column)} = ?`).join(", ")} WHERE ${where}`,
      [...fields.map((column) => values[column]), ...params],
    );
    if (!result.affectedRows && !previous.has(key)) {
      const columns = Object.keys(values);
      await connection.execute(
        `INSERT INTO ${table} (${columns.map(identifier).join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
        Object.values(values),
      );
    }
  }
}

async function writeSettings(
  connection,
  table,
  column,
  before = {},
  after = {},
) {
  for (const key of Object.keys(before)) {
    if (!Object.hasOwn(after, key)) {
      await deleteChunks(connection, table, [key]);
      await connection.execute(`DELETE FROM ${table} WHERE ${column} = ?`, [
        key,
      ]);
    }
  }
  for (const [key, value] of Object.entries(after)) {
    if (isDeepStrictEqual(value, before[key])) continue;
    const { value_data } = await saveChunks(connection, table, [key], {
      value_data: JSON.stringify(value),
    });
    await connection.execute(
      `INSERT INTO ${table} (${column}, value_data) VALUES (?, ?) ON DUPLICATE KEY UPDATE value_data = VALUES(value_data)`,
      [key, value_data],
    );
  }
}

const settingsFrom = (data) =>
  Object.fromEntries(
    settingsKeys
      .filter((key) => data[key] != null)
      .map((key) => [key, data[key]]),
  );

async function writeChanges(connection, before, after) {
  for (const [property, model] of tables) {
    if (isDeepStrictEqual(before[property], after[property])) continue;
    await writeRecords(connection, model, before[property], after[property]);
  }
  await writeSettings(
    connection,
    "portal_settings",
    "setting_name",
    settingsFrom(before),
    settingsFrom(after),
  );
  await writeSettings(
    connection,
    "payroll_deductions",
    "month",
    before.payrollDeductions,
    after.payrollDeductions,
  );
}

async function loadRecords(connection, selectedTables = tables) {
  const data = {};
  const fullSnapshot = selectedTables === tables;
  const [chunks] = await connection.query(
    `SELECT table_name, row_key, column_name, contents FROM portal_record_chunks
     ${fullSnapshot ? "" : "WHERE table_name IN (?)"}
     ORDER BY table_name, row_key, column_name, part_index`,
    fullSnapshot ? [] : [selectedTables.map(([, model]) => model.name)],
  );
  const overflow = new Map();
  for (const { table_name, row_key, column_name, contents } of chunks) {
    const key = `${table_name}:${row_key}`;
    if (!overflow.has(key)) overflow.set(key, new Map());
    const columns = overflow.get(key);
    if (!columns.has(column_name)) columns.set(column_name, []);
    columns.get(column_name).push(contents);
  }
  const restore = (table, key, row) => {
    const columns = overflow.get(`${table}:${rowKey(key)}`);
    if (columns) {
      for (const [name, parts] of columns)
        row[name] = Buffer.concat(parts).toString("utf8");
    }
    return row;
  };
  for (const [property, model] of selectedTables) {
    const [rows] = await connection.query(
      `SELECT * FROM ${identifier(model.name)} WHERE portal_order IS NOT NULL ORDER BY portal_order DESC`,
    );
    const keyColumns = keyColumnsFor(model);
    const decode = (row) =>
      decodeRow(
        model,
        restore(
          model.name,
          keyColumns.map((key) => row[key]),
          row,
        ),
      );
    if (!model.singleton) data[property] = rows.map(decode);
    else if (rows.length) data[property] = decode(rows[0]);
  }
  if (!fullSnapshot) return data;

  const [settings] = await connection.query(
    "SELECT setting_name, value_data FROM portal_settings",
  );
  for (const row of settings) {
    if (settingsKeys.includes(row.setting_name)) {
      data[row.setting_name] = parseJson(
        restore("portal_settings", [row.setting_name], row).value_data,
      );
    }
  }
  const [deductions] = await connection.query(
    "SELECT month, value_data FROM payroll_deductions",
  );
  data.payrollDeductions = Object.fromEntries(
    deductions.map((row) => [
      row.month,
      parseJson(restore("payroll_deductions", [row.month], row).value_data),
    ]),
  );
  return data;
}

async function versionOf(connection, lock = false) {
  const [[row]] = await connection.query(
    `SELECT revision FROM portal_data_revision WHERE id = 1${lock ? " FOR UPDATE" : ""}`,
  );
  return row?.revision == null ? null : String(row.revision);
}

async function stateAt(connection, version, refreshGrowth) {
  if (cached?.version === version) {
    // Direct MariaDB edits to these records do not increment the portal revision.
    return refreshGrowth ? { ...cached.data, ...await loadRecords(connection, growthTables) } : cached.data;
  }
  if (version == null)
    throw new Error(
      "The portal database migration has not finished. Restart HRMS.",
    );
  return loadRecords(connection);
}

function remember(version, data) {
  if (!cached || BigInt(version) >= BigInt(cached.version))
    cached = { version, data };
}

export async function importPortalRecords(connection, readLegacy) {
  if ((await versionOf(connection)) !== null) return;
  await ensurePortalColumns(connection);
  const data = readLegacy();
  await connection.beginTransaction();
  try {
    await writeChanges(connection, {}, data);
    await connection.execute(
      "INSERT INTO portal_data_revision (id, revision) VALUES (1, 1)",
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  }
}

export async function readPortalRecords({ refreshGrowth = false } = {}) {
  const pool = getPool();
  if (!refreshGrowth) {
    const current = await versionOf(pool);
    if (cached?.version === current) return cached.data;
  }

  const connection = await pool.getConnection();
  try {
    await connection.query("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ");
    await connection.query(
      "START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY",
    );
    const version = await versionOf(connection);
    const data = await stateAt(connection, version, refreshGrowth);
    await connection.commit();
    remember(version, data);
    return data;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function changePortalRecords(work, { refreshGrowth = false } = {}) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    // Recheck permissions and write related records against the same committed state.
    const version = await versionOf(connection, true);
    const before = await stateAt(connection, version, refreshGrowth);
    const draft = structuredClone(before);
    const { result, data } = await work(draft, connection);
    const changed = !isDeepStrictEqual(before, data);
    const newVersion = changed ? (BigInt(version) + 1n).toString() : version;
    if (changed) {
      await writeChanges(connection, before, data);
      await connection.execute(
        "UPDATE portal_data_revision SET revision = ? WHERE id = 1",
        [newVersion],
      );
    }
    await connection.commit();
    remember(newVersion, data);
    return result;
  } catch (error) {
    await connection.rollback();
    if (error.code === "ER_DUP_ENTRY") {
      throw Object.assign(
        new Error(
          "A record with the same identifier or unique value already exists.",
        ),
        { status: 409 },
      );
    }
    throw error;
  } finally {
    connection.release();
  }
}
