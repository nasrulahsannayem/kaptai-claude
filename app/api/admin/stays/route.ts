import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { stays, stayUnits } from '@/db/schema';
import { requirePermission } from '@/lib/api-guard';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

const staySchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(191)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  cat: z.string().trim().min(1).max(64),
  badgeBn: z.string().trim().min(1).max(200),
  badgeEn: z.string().trim().min(1).max(200),
  icon: z.string().trim().min(1).max(64).default('home'),
  taglineBn: z.string().trim().max(500).default(''),
  taglineEn: z.string().trim().max(500).default(''),
  descBn: z.array(z.string()).default(['', '']),
  descEn: z.array(z.string()).default(['', '']),
  capBn: z.string().trim().max(200).nullable().optional(),
  capEn: z.string().trim().max(200).nullable().optional(),
  attached: z.boolean().default(false),
  washBn: z.string().trim().max(300).nullable().optional(),
  washEn: z.string().trim().max(300).nullable().optional(),
  powerBn: z.string().trim().max(200).nullable().optional(),
  powerEn: z.string().trim().max(200).nullable().optional(),
  wifiBn: z.string().trim().max(300).nullable().optional(),
  wifiEn: z.string().trim().max(300).nullable().optional(),
  chargeBn: z.string().trim().max(300).nullable().optional(),
  chargeEn: z.string().trim().max(300).nullable().optional(),
  priceAmt: z.coerce.number().int().min(0).max(10000000),
  priceUnitBn: z.string().trim().min(1).max(100),
  priceUnitEn: z.string().trim().min(1).max(100),
  pricePrefix: z.boolean().default(false),
});

function dbUnavailableResponse(emptyData?: unknown) {
  return NextResponse.json(
    {
      success: false,
      code: 'DB_UNAVAILABLE',
      error: 'Database is currently unavailable',
      ...(emptyData !== undefined ? { data: emptyData } : {}),
    },
    { status: 503 }
  );
}

function revalidateStayPages(slug?: string) {
  revalidatePath('/');
  if (slug) {
    revalidatePath(`/stays/${slug}`);
  }
}

export async function GET() {
  const guardResult = await requirePermission('stays', 'view');
  if (guardResult) return guardResult;
  if (!isDatabaseConfigured()) return dbUnavailableResponse([]);

  try {
    const stayRows = await db.select().from(stays).orderBy(asc(stays.id));
    const unitsRows = await db.select().from(stayUnits).orderBy(asc(stayUnits.id));

    const grouped = stayRows.map((s) => ({
      ...s,
      units: unitsRows.filter((u) => u.stayId === s.id),
    }));

    return NextResponse.json({ success: true, data: grouped });
  } catch (error) {
    console.error('[api/admin/stays] GET error:', error);
    if (isDbUnavailableError(error)) return dbUnavailableResponse([]);
    return NextResponse.json({ success: false, error: 'Failed to load stays' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guardResult = await requirePermission('stays', 'manage');
  if (guardResult) return guardResult;
  if (!isDatabaseConfigured()) return dbUnavailableResponse();

  try {
    const body = await request.json();
    const parsed = staySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { id: _ignoreId, ...data } = parsed.data;
    const createdStay = await db.insert(stays).values({
      ...data,
      capBn: data.capBn ?? null,
      capEn: data.capEn ?? null,
      washBn: data.washBn ?? null,
      washEn: data.washEn ?? null,
      powerBn: data.powerBn ?? null,
      powerEn: data.powerEn ?? null,
      wifiBn: data.wifiBn ?? null,
      wifiEn: data.wifiEn ?? null,
      chargeBn: data.chargeBn ?? null,
      chargeEn: data.chargeEn ?? null,
    });
    revalidateStayPages(data.slug);

    return NextResponse.json({ success: true, data: { id: createdStay[0].insertId } });
  } catch (error) {
    console.error('[api/admin/stays] POST error:', error);
    if (isDbUnavailableError(error)) return dbUnavailableResponse();
    return NextResponse.json({ success: false, error: 'Failed to create stay' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const guardResult = await requirePermission('stays', 'manage');
  if (guardResult) return guardResult;
  if (!isDatabaseConfigured()) return dbUnavailableResponse();

  try {
    const body = await request.json();
    const parsed = staySchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        {
          success: false,
          error: !parsed.success ? 'Validation failed' : 'Missing stay id',
          details: !parsed.success ? parsed.error.flatten().fieldErrors : undefined,
        },
        { status: 400 }
      );
    }

    const { id, ...data } = parsed.data;
    const existing = await db.select({ id: stays.id }).from(stays).where(eq(stays.id, id)).limit(1);
    if (existing.length === 0) {
      return NextResponse.json({ success: false, error: 'Stay not found' }, { status: 404 });
    }

    await db
      .update(stays)
      .set({
        ...data,
        capBn: data.capBn ?? null,
        capEn: data.capEn ?? null,
        washBn: data.washBn ?? null,
        washEn: data.washEn ?? null,
        powerBn: data.powerBn ?? null,
        powerEn: data.powerEn ?? null,
        wifiBn: data.wifiBn ?? null,
        wifiEn: data.wifiEn ?? null,
        chargeBn: data.chargeBn ?? null,
        chargeEn: data.chargeEn ?? null,
      })
      .where(eq(stays.id, id));

    revalidateStayPages(data.slug);
    return NextResponse.json({ success: true, data: { id } });
  } catch (error) {
    console.error('[api/admin/stays] PUT error:', error);
    if (isDbUnavailableError(error)) return dbUnavailableResponse();
    return NextResponse.json({ success: false, error: 'Failed to update stay' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const guardResult = await requirePermission('stays', 'manage');
  if (guardResult) return guardResult;
  if (!isDatabaseConfigured()) return dbUnavailableResponse();

  try {
    const url = new URL(request.url);
    const numericId = Number(url.searchParams.get('id'));
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid id' }, { status: 400 });
    }

    await db.delete(stayUnits).where(eq(stayUnits.stayId, numericId));
    await db.delete(stays).where(eq(stays.id, numericId));
    revalidateStayPages();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[api/admin/stays] DELETE error:', error);
    if (isDbUnavailableError(error)) return dbUnavailableResponse();
    return NextResponse.json({ success: false, error: 'Failed to delete stay' }, { status: 500 });
  }
}
