export interface DashboardData {
  settings: Record<string, unknown>;
  team: unknown[];
}

async function getJson(url: string): Promise<any> {
  const res = await fetch(url);
  return res.json();
}

export async function fetchDashboard(): Promise<DashboardData> {
  const [configJson, teamJson] = await Promise.all([
    getJson('/api/config'),
    getJson('/api/team'),
  ]);

  return {
    settings: configJson?.success ? (configJson.data ?? {}) : {},
    team: teamJson?.success && Array.isArray(teamJson.data) ? teamJson.data : [],
  };
}
