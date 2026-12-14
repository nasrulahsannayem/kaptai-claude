import { NextResponse } from 'next/server';
import { db } from '@/db';
import { teamMembers } from '@/db/schema';
import { asc } from 'drizzle-orm';
import { requireAdmin } from '@/lib/api-guard';

// GET /api/team - Get team members (public)
export async function GET() {
  try {
    const members = await db.select().from(teamMembers).orderBy(asc(teamMembers.displayOrder));
    return NextResponse.json({ success: true, data: members });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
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

    await db.insert(teamMembers).values({
      name,
      role,
      phone,
      image,
      displayOrder: displayOrder || 0,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}