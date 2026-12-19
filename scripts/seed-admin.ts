import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../db/schema';
import {
  ensureSchemaAligned,
  ensureSuperAdmin,
  resolveBootstrapConfig,
} from '../lib/bootstrap-admin';
import 'dotenv/config';

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set. Add it to .env before running db:seed-admin.');
    process.exit(1);
  }

  const config = resolveBootstrapConfig(process.env, process.argv.slice(2));
  if (!config) {
    console.error(
      'SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD must be set in .env before running db:seed-admin.',
    );
    process.exit(1);
  }

  const url = new URL(process.env.DATABASE_URL);
  const pool = mysql.createPool({
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ''),
    waitForConnections: true,
    connectionLimit: 2,
  });

  try {
    const { addedColumns } = await ensureSchemaAligned(pool);
    if (addedColumns.length > 0) {
      console.log(`Schema aligned (added columns: ${addedColumns.join(', ')})`);
    }
    const db = drizzle(pool, { schema, mode: 'default' });
    const result = await ensureSuperAdmin(db, config);
    console.log(`Super Admin sync complete: status=${result.status} email=${result.email}`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('Super Admin seed failed:', err);
  process.exit(1);
});
