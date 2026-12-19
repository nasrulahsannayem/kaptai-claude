export interface TeamInput {
  name: string;
  role: string;
  phone: string;
  image: string;
  displayOrder?: number;
}

export function isValidImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeTeamInput(form: any): TeamInput | { error: string } {
  const name = typeof form?.name === 'string' ? form.name.trim() : '';
  const role = typeof form?.role === 'string' ? form.role.trim() : '';
  const phone = typeof form?.phone === 'string' ? form.phone.trim() : '';
  const image = typeof form?.image === 'string' ? form.image.trim() : '';

  if (!name || !role || !phone || !image) {
    return { error: 'Missing required fields' };
  }
  if (!isValidImageUrl(image)) {
    return { error: 'Invalid image URL' };
  }
  const order = Number(form.displayOrder);
  return {
    name: name.slice(0, 191),
    role: role.slice(0, 191),
    phone: phone.slice(0, 50),
    image: image.slice(0, 1024),
    displayOrder: Number.isFinite(order) ? Math.max(0, Math.floor(order)) : 0,
  };
}

export function normalizeTeamDelete(id: any) {
  const nid = Number(id);
  if (!Number.isInteger(nid) || nid <= 0) return { error: 'Invalid ID' };
  return { id: nid };
}
