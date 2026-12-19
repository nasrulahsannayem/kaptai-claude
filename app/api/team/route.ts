import { NextResponse } from 'next/server';
import { db } from '@/db';
import { teamMembers } from '@/db/schema';
import { asc } from 'drizzle-orm';
import { requireAdmin } from '@/lib/api-guard';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

// GET /api/team - Get team members (public)
export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable', data: [] },
      { status: 503 }
    );
  }
  try {
    const members = await db.select().from(teamMembers).orderBy(asc(teamMembers.displayOrder));
    return NextResponse.json({ success: true, data: members });
  } catch (error: unknown) {
    console.error('[api/team] GET error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable', data: [] },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to load team members' }, { status: 500 });
  }
}

// POST /api/team - Add team member (admin only)
export async function POST(request: Request) {
  const authCheck = await requireAdmin();
  if (authCheck) return authCheck;

  try {
    const body = await request.json();
    const { name, role, phone, image, displayOrder } = body;

    if (!name || !role || !phone || !image) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }

    await db.insert(teamMembers).values({
      name,
      role,
      phone,
      image,
      displayOrder: Number(displayOrder) || 0,
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('[api/team] POST error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to add team member' }, { status: 500 });
  }
}