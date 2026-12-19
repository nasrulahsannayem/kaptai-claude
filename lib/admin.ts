// Single source of truth for admin authorization metadata and pure helpers.
// Authorization itself is enforced against the MySQL `admin_users` table via
// NextAuth Credentials + lib/rbac.ts + lib/api-guard.ts.
export {
  ADMIN_ROLES,
  ADMIN_MODULES,
  ROLE_LABELS,
  MODULE_LABELS,
  ROLE_PRESETS,
  isValidRole,
  getPresetPermissions,
  normalizePermissions,
  hasPermission,
  canAccessAnyContent,
  normalizeEmail,
  canMutateTargetUser,
  type AdminRole,
  type AdminModule,
  type PermissionAction,
  type ModulePermission,
  type PermissionMap,
} from '@/lib/rbac';
