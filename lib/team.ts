export interface TeamInput {
  name: string;
  role: string;
  phone: string;
  image: string;
  displayOrder?: number;
}

export function normalizeTeamInput(form: any): TeamInput | { error: string } {
  if (!form.name || !form.role || !form.phone || !form.image) {
    return { error: 'Missing required fields' };
  }
  try {
    new URL(form.image);
  } catch {
    return { error: 'Invalid image URL' };
  }
  return {
    name: String(form.name),
    role: String(form.role),
    phone: String(form.phone),
    image: String(form.image),
    displayOrder: form.displayOrder ? Number(form.displayOrder) : 0,
  };
}

export function normalizeTeamDelete(id: any) {
  const nid = Number(id);
  if (!Number.isFinite(nid) || nid <= 0) return { error: 'Invalid ID' };
  return { id: nid };
}
