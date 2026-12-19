import { NextResponse } from 'next/server';
import { db } from '@/db';
import { teamMembers } from '@/db/schema';
import { requireAdmin } from '@/lib/api-guard';
import { normalizeTeamInput, normalizeTeamDelete } from '@/lib/team';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';
import { eq } from 'drizzle-orm';

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const input = normalizeTeamInput(body);
    if ('error' in input) return NextResponse.json({ success: false, error: input.error }, { status: 400 });

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }

    const result = await db.insert(teamMembers).values(input);
    return NextResponse.json({ success: true, data: { id: result[0].insertId } });
  } catch (error: unknown) {
    console.error('[api/admin/team] POST error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to add team member' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    const input = normalizeTeamDelete(idParam);
    if ('error' in input) return NextResponse.json({ success: false, error: input.error }, { status: 400 });

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }

    await db.delete(teamMembers).where(eq(teamMembers.id, input.id));
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('[api/admin/team] DELETE error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to delete team member' }, { status: 500 });
  }
}
