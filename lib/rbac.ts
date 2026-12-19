import { z } from 'zod';

export const ADMIN_ROLES = ['super_admin', 'manager', 'editor', 'viewer'] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_MODULES = [
  'bookings',
  'stays',
  'meals',
  'gallery',
  'faqs',
  'team',
  'settings',
  'users',
] as const;
export type AdminModule = (typeof ADMIN_MODULES)[number];

export type PermissionAction = 'view' | 'manage';

export interface ModulePermission {
  view: boolean;
  manage: boolean;
}

export type PermissionMap = Record<AdminModule, ModulePermission>;

export const ROLE_LABELS: Record<AdminRole, { bn: string; en: string }> = {
  super_admin: { bn: 'সুপার অ্যাডমিন', en: 'Super Admin' },
  manager: { bn: 'ম্যানেজার', en: 'Manager' },
  editor: { bn: 'এডিটর', en: 'Editor' },
  viewer: { bn: 'ভিউয়ার', en: 'Viewer' },
};

export const MODULE_LABELS: Record<AdminModule, { bn: string; en: string }> = {
  bookings: { bn: 'বুকিং', en: 'Bookings' },
  stays: { bn: 'স্টে ও ইউনিট', en: 'Stays & Units' },
  meals: { bn: 'খাবার চার্ট', en: 'Meals' },
  gallery: { bn: 'গ্যালারি', en: 'Gallery' },
  faqs: { bn: 'প্রশ্নোত্তর', en: 'FAQs' },
  team: { bn: 'টিম', en: 'Team' },
  settings: { bn: 'সেটিংস ও রিসিড', en: 'Settings & Reseed' },
  users: { bn: 'ইউজার ও রোল', en: 'Users & Roles' },
};

function makePerms(
  overrides: Partial<Record<AdminModule, Partial<ModulePermission>>>
): PermissionMap {
  const map = {} as PermissionMap;
  for (const mod of ADMIN_MODULES) {
    const o = overrides[mod];
    const manage = Boolean(o?.manage);
    const view = manage || Boolean(o?.view);
    map[mod] = { view, manage };
  }
  return map;
}

export const ROLE_PRESETS: Record<AdminRole, PermissionMap> = {
  super_admin: makePerms({
    bookings: { view: true, manage: true },
    stays: { view: true, manage: true },
    meals: { view: true, manage: true },
    gallery: { view: true, manage: true },
    faqs: { view: true, manage: true },
    team: { view: true, manage: true },
    settings: { view: true, manage: true },
    users: { view: true, manage: true },
  }),
  manager: makePerms({
    bookings: { view: true, manage: true },
    stays: { view: true, manage: true },
    meals: { view: true, manage: false },
    gallery: { view: true, manage: false },
    faqs: { view: true, manage: false },
    team: { view: true, manage: true },
    settings: { view: true, manage: false },
    users: { view: false, manage: false },
  }),
  editor: makePerms({
    bookings: { view: false, manage: false },
    stays: { view: true, manage: true },
    meals: { view: true, manage: true },
    gallery: { view: true, manage: true },
    faqs: { view: true, manage: true },
    team: { view: true, manage: true },
    settings: { view: false, manage: false },
    users: { view: false, manage: false },
  }),
  viewer: makePerms({
    bookings: { view: true, manage: false },
    stays: { view: true, manage: false },
    meals: { view: true, manage: false },
    gallery: { view: true, manage: false },
    faqs: { view: true, manage: false },
    team: { view: true, manage: false },
    settings: { view: true, manage: false },
    users: { view: false, manage: false },
  }),
};

export function isValidRole(value: unknown): value is AdminRole {
  return typeof value === 'string' && (ADMIN_ROLES as readonly string[]).includes(value);
}

export function getPresetPermissions(role: AdminRole): PermissionMap {
  return structuredClone(ROLE_PRESETS[role]);
}

export function normalizePermissions(role: AdminRole, raw: unknown): PermissionMap {
  if (role === 'super_admin') {
    return getPresetPermissions('super_admin');
  }
  const fallback = getPresetPermissions(role);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return fallback;
  }
  const input = raw as Record<string, unknown>;
  const normalized = {} as PermissionMap;
  for (const mod of ADMIN_MODULES) {
    const entry = input[mod];
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const e = entry as Record<string, unknown>;
      const manage = Boolean(e.manage);
      const view = manage || Boolean(e.view);
      normalized[mod] = { view, manage };
    } else {
      normalized[mod] = { ...fallback[mod] };
    }
  }
  // Only super_admin role can manage users by default unless explicitly granted via UI checkbox
  return normalized;
}

export function hasPermission(
  role: AdminRole | string | undefined | null,
  permissions: Partial<PermissionMap> | unknown,
  mod: AdminModule,
  action: PermissionAction = 'view'
): boolean {
  if (!isValidRole(role)) return false;
  if (role === 'super_admin') return true;
  if (!permissions || typeof permissions !== 'object') return false;
  const entry = (permissions as Record<string, { view?: boolean; manage?: boolean } | undefined>)[mod];
  if (!entry) return false;
  if (action === 'manage') return Boolean(entry.manage);
  return Boolean(entry.view || entry.manage);
}

export function canAccessAnyContent(
  role: AdminRole | string | undefined | null,
  permissions: Partial<PermissionMap> | unknown,
  action: PermissionAction = 'view'
): boolean {
  return (['stays', 'meals', 'gallery', 'faqs'] as AdminModule[]).some((m) =>
    hasPermission(role, permissions, m, action)
  );
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const permissionEntrySchema = z.object({
  view: z.boolean(),
  manage: z.boolean(),
});

export const permissionMapSchema = z.object({
  bookings: permissionEntrySchema,
  stays: permissionEntrySchema,
  meals: permissionEntrySchema,
  gallery: permissionEntrySchema,
  faqs: permissionEntrySchema,
  team: permissionEntrySchema,
  settings: permissionEntrySchema,
  users: permissionEntrySchema,
});

export function canMutateTargetUser(params: {
  actorId: number;
  targetId: number;
  targetCurrentRole: AdminRole;
  targetCurrentActive: boolean;
  nextRole?: AdminRole;
  nextActive?: boolean;
  isDelete?: boolean;
  activeSuperAdminCount: number;
}): { ok: true } | { ok: false; error: string } {
  const {
    actorId,
    targetId,
    targetCurrentRole,
    targetCurrentActive,
    nextRole,
    nextActive,
    isDelete,
    activeSuperAdminCount,
  } = params;

  const isSelf = actorId === targetId;

  if (isSelf && isDelete) {
    return { ok: false, error: 'You cannot delete your own account' };
  }
  if (isSelf && nextActive === false) {
    return { ok: false, error: 'You cannot deactivate your own account' };
  }
  if (isSelf && nextRole && nextRole !== 'super_admin' && targetCurrentRole === 'super_admin') {
    return { ok: false, error: 'You cannot remove your own Super Admin role' };
  }

  const removesActiveSuperAdmin =
    targetCurrentRole === 'super_admin' &&
    targetCurrentActive &&
    (isDelete === true || nextActive === false || (nextRole !== undefined && nextRole !== 'super_admin'));

  if (removesActiveSuperAdmin && activeSuperAdminCount <= 1) {
    return { ok: false, error: 'At least one active Super Admin account is required' };
  }

  return { ok: true };
}
