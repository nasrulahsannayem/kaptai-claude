export const GENERAL_KEY = 'general';

export function upsertSettingsPayload(body: Record<string, unknown>) {
  const value: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body)) {
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || v === null) {
      value[k] = v;
    }
  }
  return { key: GENERAL_KEY, value };
}
