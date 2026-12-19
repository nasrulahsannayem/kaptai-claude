import { eq } from 'drizzle-orm';
import type { MySql2Database } from 'drizzle-orm/mysql2';
import type mysql from 'mysql2/promise';
import * as schema from '../db/schema';
import { hashPassword, validatePasswordStrength, verifyPassword } from './password';
import { getPresetPermissions } from './rbac';

export interface SuperAdminBootstrapConfig {
  email: string;
  password: string;
  name: string;
  syncPassword: boolean;
}

export interface SuperAdminBootstrapResult {
  seeded: boolean;
  status: 'skipped' | 'created' | 'updated_role_only' | 'updated_with_password';
  email?: string;
}

export function resolveBootstrapConfig(
  env: Record<string, string | undefined>,
  argv: string[] = [],
): SuperAdminBootstrapConfig | null {
  const email = env.SUPER_ADMIN_EMAIL?.trim().toLowerCase() ?? '';
  const password = env.SUPER_ADMIN_PASSWORD ?? '';
  if (!email || !password) {
    return null;
  }

  const name = env.SUPER_ADMIN_NAME?.trim() || 'Super Admin';
  const syncEnv = (env.SUPER_ADMIN_SYNC_PASSWORD ?? '').trim().toLowerCase();
  const syncPassword =
    argv.includes('--sync-password') || syncEnv === 'true' || syncEnv === '1' || syncEnv === 'yes';

  return { email, password, name, syncPassword };
}

async function getExistingColumns(pool: mysql.Pool, tableName: string): Promise<Set<string>> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT COLUMN_NAME AS columnName
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
    [tableName],
  );
  return new Set(
    rows.map((row) => String(row.columnName ?? row.COLUMN_NAME ?? '').toLowerCase()).filter(Boolean),
  );
}

/**
 * Idempotently aligns `admin_users`, `admin_audit_logs`, and `bookings` columns
 * so legacy phpMyAdmin databases work cleanly without dropping or overwriting data.
 */
export async function ensureSchemaAligned(pool: mysql.Pool): Promise<{ addedColumns: string[] }> {
  const addedColumns: string[] = [];

  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`admin_users\` (
      \`id\` int NOT NULL AUTO_INCREMENT,
      \`name\` varchar(191) NOT NULL DEFAULT 'Admin',
      \`email\` varchar(191) NOT NULL,
      \`password_hash\` varchar(512) NOT NULL DEFAULT '',
      \`role\` varchar(32) NOT NULL DEFAULT 'viewer',
      \`permissions\` json DEFAULT NULL,
      \`is_active\` tinyint(1) NOT NULL DEFAULT 0,
      \`token_version\` int NOT NULL DEFAULT 1,
      \`must_change_password\` tinyint(1) NOT NULL DEFAULT 1,
      \`last_login_at\` timestamp NULL DEFAULT NULL,
      \`created_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      \`created_by_id\` int DEFAULT NULL,
      PRIMARY KEY (\`id\`),
      UNIQUE KEY \`admin_users_email_unique\` (\`email\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const adminCols = await getExistingColumns(pool, 'admin_users');
  const adminAlterSpecs: Array<[string, string]> = [
    ['name', "ADD COLUMN `name` varchar(191) NOT NULL DEFAULT 'Admin'"],
    ['password_hash', "ADD COLUMN `password_hash` varchar(512) NOT NULL DEFAULT ''"],
    ['role', "ADD COLUMN `role` varchar(32) NOT NULL DEFAULT 'viewer'"],
    ['permissions', 'ADD COLUMN `permissions` json DEFAULT NULL'],
    ['is_active', 'ADD COLUMN `is_active` tinyint(1) NOT NULL DEFAULT 0'],
    ['token_version', 'ADD COLUMN `token_version` int NOT NULL DEFAULT 1'],
    ['must_change_password', 'ADD COLUMN `must_change_password` tinyint(1) NOT NULL DEFAULT 1'],
    ['last_login_at', 'ADD COLUMN `last_login_at` timestamp NULL DEFAULT NULL'],
    ['created_at', 'ADD COLUMN `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP'],
    [
      'updated_at',
      'ADD COLUMN `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    ],
    ['created_by_id', 'ADD COLUMN `created_by_id` int DEFAULT NULL'],
  ];

  for (const [col, alterClause] of adminAlterSpecs) {
    if (!adminCols.has(col)) {
      await pool.query(`ALTER TABLE \`admin_users\` ${alterClause}`);
      addedColumns.push(`admin_users.${col}`);
    }
  }

  await pool.query(`UPDATE \`admin_users\` SET \`permissions\` = '{}' WHERE \`permissions\` IS NULL`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`admin_audit_logs\` (
      \`id\` int NOT NULL AUTO_INCREMENT,
      \`actor_user_id\` int DEFAULT NULL,
      \`target_user_id\` int DEFAULT NULL,
      \`action\` varchar(64) NOT NULL,
      \`summary\` varchar(255) NOT NULL,
      \`created_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      KEY \`idx_admin_audit_created_at\` (\`created_at\`),
      KEY \`idx_admin_audit_actor\` (\`actor_user_id\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const bookingCols = await getExistingColumns(pool, 'bookings');
  if (bookingCols.size > 0) {
    if (!bookingCols.has('stay_slug')) {
      await pool.query('ALTER TABLE `bookings` ADD COLUMN `stay_slug` varchar(191) DEFAULT NULL');
      addedColumns.push('bookings.stay_slug');
    }
    if (!bookingCols.has('guests')) {
      await pool.query('ALTER TABLE `bookings` ADD COLUMN `guests` int DEFAULT NULL');
      addedColumns.push('bookings.guests');
    }
  }

  return { addedColumns };
}

export async function ensureSuperAdmin(
  db: MySql2Database<typeof schema>,
  config: SuperAdminBootstrapConfig | null,
): Promise<SuperAdminBootstrapResult> {
  if (!config) {
    return { seeded: false, status: 'skipped' };
  }

  if (!config.email.includes('@') || !config.email.includes('.')) {
    throw new Error('SUPER_ADMIN_EMAIL must be a valid email address');
  }

  const strength = validatePasswordStrength(config.password);
  if (!strength.ok) {
    throw new Error(`SUPER_ADMIN_PASSWORD rejected: ${strength.error}`);
  }

  const permissions = getPresetPermissions('super_admin');
  const existing = await db
    .select()
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.email, config.email))
    .limit(1);

  if (existing.length === 0) {
    const passwordHash = await hashPassword(config.password);
    await db.insert(schema.adminUsers).values({
      name: config.name,
      email: config.email,
      passwordHash,
      role: 'super_admin',
      permissions,
      isActive: true,
      tokenVersion: 1,
      mustChangePassword: false,
    });
    return { seeded: true, status: 'created', email: config.email };
  }

  const passwordMatches = existing[0].passwordHash
    ? await verifyPassword(config.password, existing[0].passwordHash)
    : false;

  const updateFields: Partial<typeof schema.adminUsers.$inferInsert> = {
    name: config.name,
    role: 'super_admin',
    permissions,
    isActive: true,
    mustChangePassword: false,
    updatedAt: new Date(),
  };

  let didUpdatePassword = false;
  if (config.syncPassword && !passwordMatches) {
    updateFields.passwordHash = await hashPassword(config.password);
    updateFields.tokenVersion = (existing[0].tokenVersion ?? 1) + 1;
    didUpdatePassword = true;
  }

  await db
    .update(schema.adminUsers)
    .set(updateFields)
    .where(eq(schema.adminUsers.id, existing[0].id));

  return {
    seeded: true,
    status: didUpdatePassword ? 'updated_with_password' : 'updated_role_only',
    email: config.email,
  };
}
