import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { teamMembers } from '@/db/schema';
import { requirePermission } from '@/lib/api-guard';
import { normalizeTeamInput, normalizeTeamDelete } from '@/lib/team';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

function dbOffline(data?: unknown) {
  return NextResponse.json(
    {
      success: false,
      code: 'DB_UNAVAILABLE',
      error: 'Database is currently unavailable',
      ...(data !== undefined ? { data } : {}),
    },
    { status: 503 }
  );
}

export async function GET() {
  const guard = await requirePermission('team', 'view');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline([]);

  try {
    const rows = await db
      .select()
      .from(teamMembers)
      .orderBy(asc(teamMembers.displayOrder), asc(teamMembers.id));
    return NextResponse.json({ success: true, data: rows });
  } catch (error: unknown) {
    console.error('[api/admin/team] GET error:', error);
    if (isDbUnavailableError(error)) return dbOffline([]);
    return NextResponse.json({ success: false, error: 'Failed to load team members' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requirePermission('team', 'manage');
  if (guard) return guard;

  try {
    const body = await request.json();
    const input = normalizeTeamInput(body);
    if ('error' in input) {
      return NextResponse.json({ success: false, error: input.error }, { status: 400 });
    }
    if (!isDatabaseConfigured()) return dbOffline();

    const result = await db.insert(teamMembers).values(input);
    revalidatePath('/');
    return NextResponse.json({ success: true, data: { id: result[0].insertId } });
  } catch (error: unknown) {
    console.error('[api/admin/team] POST error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to add team member' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const guard = await requirePermission('team', 'manage');
  if (guard) return guard;

  try {
    const body = await request.json();
    const idCheck = normalizeTeamDelete(body?.id);
    if ('error' in idCheck) {
      return NextResponse.json({ success: false, error: idCheck.error }, { status: 400 });
    }
    const input = normalizeTeamInput(body);
    if ('error' in input) {
      return NextResponse.json({ success: false, error: input.error }, { status: 400 });
    }
    if (!isDatabaseConfigured()) return dbOffline();

    const result = await db.update(teamMembers).set(input).where(eq(teamMembers.id, idCheck.id));
    if (result[0].affectedRows === 0) {
      return NextResponse.json({ success: false, error: 'Team member not found' }, { status: 404 });
    }
    revalidatePath('/');
    return NextResponse.json({ success: true, data: { id: idCheck.id } });
  } catch (error: unknown) {
    console.error('[api/admin/team] PUT error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to update team member' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const guard = await requirePermission('team', 'manage');
  if (guard) return guard;

  try {
    const { searchParams } = new URL(request.url);
    const input = normalizeTeamDelete(searchParams.get('id'));
    if ('error' in input) {
      return NextResponse.json({ success: false, error: input.error }, { status: 400 });
    }
    if (!isDatabaseConfigured()) return dbOffline();

    await db.delete(teamMembers).where(eq(teamMembers.id, input.id));
    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('[api/admin/team] DELETE error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to delete team member' }, { status: 500 });
  }
}
