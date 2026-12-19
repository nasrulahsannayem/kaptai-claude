import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import { teamMembers } from '@/db/schema';
import { asc } from 'drizzle-orm';
import { requirePermission } from '@/lib/api-guard';
import { normalizeTeamInput } from '@/lib/team';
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
    const members = await db
      .select()
      .from(teamMembers)
      .orderBy(asc(teamMembers.displayOrder), asc(teamMembers.id));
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

// POST /api/team - Add team member (team:manage permission required)
export async function POST(request: Request) {
  const authCheck = await requirePermission('team', 'manage');
  if (authCheck) return authCheck;

  try {
    const body = await request.json();
    const input = normalizeTeamInput(body);
    if ('error' in input) {
      return NextResponse.json({ success: false, error: input.error }, { status: 400 });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }

    const result = await db.insert(teamMembers).values(input);
    revalidatePath('/');

    return NextResponse.json({ success: true, data: { id: result[0].insertId } });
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
