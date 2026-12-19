import type { DefaultSession } from 'next-auth';
import type { AdminRole, PermissionMap } from '@/lib/rbac';

declare module 'next-auth' {
  interface User {
    id?: string;
    role?: AdminRole;
    permissions?: PermissionMap;
    tokenVersion?: number;
    mustChangePassword?: boolean;
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: AdminRole;
      permissions: PermissionMap;
      tokenVersion: number;
      mustChangePassword: boolean;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    uid?: number;
    email?: string;
    name?: string;
    role?: AdminRole;
    permissions?: PermissionMap;
    tokenVersion?: number;
    mustChangePassword?: boolean;
  }
}
