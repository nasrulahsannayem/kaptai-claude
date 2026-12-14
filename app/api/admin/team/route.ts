import { NextResponse } from 'next/server';
import { db } from '@/db';
import { teamMembers } from '@/db/schema';
import { requireAdmin } from '@/lib/api-guard';
import { normalizeTeamInput, normalizeTeamDelete } from '@/lib/team';
import { eq } from 'drizzle-orm';

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const input = normalizeTeamInput(body);
    if ('error' in input) return NextResponse.json({ success: false, error: input.error }, { status: 400 });

    const result = await db.insert(teamMembers).values(input).returning({ id: teamMembers.id });
    return NextResponse.json({ success: true, data: result[0] });
  } catch (error: any) {
    console.error('[api/admin/team] POST error:', error);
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

    await db.delete(teamMembers).where(eq(teamMembers.id, input.id));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[api/admin/team] DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete team member' }, { status: 500 });
  }
}
