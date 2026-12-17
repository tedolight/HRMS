import { closePool, databaseErrorHint, dbConfig } from '../config/db.js';
import { ensureFirstAdmin } from './seed.js';
import { ensureSchemaReady } from './schemaBootstrapper.js';

const adminsOnly = process.argv.includes('--admins-only');

try {
  await ensureSchemaReady({ adminsOnly });
  if (process.argv.includes('--setup-admin')) await ensureFirstAdmin({ required: true });
  console.log(`[Database] ${dbConfig.database} is ready.`);
} catch (error) {
  console.error('[Migration]', error.message);
  const hint = databaseErrorHint(error);
  if (hint) console.error(hint);
  process.exitCode = 1;
} finally {
  await closePool();
}
