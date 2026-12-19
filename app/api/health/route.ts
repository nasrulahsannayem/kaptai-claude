import { NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@/db';
import { isDatabaseConfigured } from '@/lib/db-error';

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  let dbReachable = false;

  if (dbConfigured) {
    try {
      await db.execute(sql`SELECT 1`);
      dbReachable = true;
    } catch {
      dbReachable = false;
    }
  }

  return NextResponse.json({
    ok: true,
    dbConfigured,
    dbReachable,
    timestamp: new Date().toISOString(),
  });
}
