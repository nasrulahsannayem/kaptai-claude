import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema';

// mysql2 pool against the shared aaPanel MariaDB instance. DATABASE_URL is a
// standard `mysql://user:pass@host:3306/db` string (see .env.example).
const url = new URL(process.env.DATABASE_URL || 'mysql://dummy:dummy@127.0.0.1:3306/dummy');
const pool = mysql.createPool({
  host: url.hostname,
  port: url.port ? Number(url.port) : 3306,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ''),
  waitForConnections: true,
  connectionLimit: 5,
});

export const db = drizzle(pool, { schema, mode: 'default' });
