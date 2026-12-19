export type ReseedPlan = Array<{
  table: string;
  rows: Record<string, unknown>[];
}>;

/** Explicit allowlist of content-only tables that may ever be reseeded from seed_data.json. */
export const SAFE_RESEED_TABLES = new Set([
  'settings',
  'stays',
  'stay_units',
  'posters',
  'meals',
  'experiences',
  'gallery',
  'faqs',
]);

export function buildReseedPlan(seed: Record<string, unknown>): ReseedPlan {
  const plan: ReseedPlan = [];
  for (const [table, rows] of Object.entries(seed)) {
    if (Array.isArray(rows)) {
      plan.push({ table, rows });
    } else if (rows && typeof rows === 'object') {
      // Single object (like site) - wrap in array
      plan.push({ table, rows: [rows as Record<string, unknown>] });
    }
  }
  return plan;
}
