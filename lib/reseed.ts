import { z } from 'zod';

export type ReseedPlan = Array<{
  table: string;
  rows: Record<string, unknown>[];
}>;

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