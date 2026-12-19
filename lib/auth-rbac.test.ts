import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, validatePasswordStrength } from './password';
import {
  getPresetPermissions,
  normalizePermissions,
  hasPermission,
  canMutateTargetUser,
  normalizeEmail,
} from './rbac';
import {
  checkLoginRateLimit,
  recordFailedLogin,
  clearLoginFailures,
} from './login-rate-limit';

test('hashPassword and verifyPassword round-trip with unique salts', async () => {
  const hashA = await hashPassword('EcoValley2026');
  const hashB = await hashPassword('EcoValley2026');
  assert.notEqual(hashA, hashB);
  assert.equal(await verifyPassword('EcoValley2026', hashA), true);
  assert.equal(await verifyPassword('WrongPass123', hashA), false);
  assert.equal(await verifyPassword('EcoValley2026', 'invalid-hash'), false);
});

test('validatePasswordStrength enforces minimum length and letter+number mix', () => {
  assert.equal(validatePasswordStrength('short1').ok, false);
  assert.equal(validatePasswordStrength('allletters').ok, false);
  assert.equal(validatePasswordStrength('123456789').ok, false);
  assert.equal(validatePasswordStrength('ValidPass1').ok, true);
});

test('RBAC presets and module overrides behave as expected', () => {
  const superPerms = getPresetPermissions('super_admin');
  assert.equal(hasPermission('super_admin', superPerms, 'users', 'manage'), true);

  const editorPerms = normalizePermissions('editor', {
    bookings: { view: true, manage: false },
  });
  assert.equal(hasPermission('editor', editorPerms, 'bookings', 'view'), true);
  assert.equal(hasPermission('editor', editorPerms, 'bookings', 'manage'), false);
  assert.equal(hasPermission('editor', editorPerms, 'gallery', 'manage'), true);
  assert.equal(hasPermission('editor', editorPerms, 'users', 'view'), false);

  // manage implies view when normalized
  const viewerPerms = normalizePermissions('viewer', {
    meals: { view: false, manage: true },
  });
  assert.equal(viewerPerms.meals.view, true);
  assert.equal(hasPermission('viewer', viewerPerms, 'meals', 'view'), true);
  assert.equal(normalizeEmail('  Admin@Example.COM '), 'admin@example.com');
});

test('canMutateTargetUser prevents self-lockout and removing the last active super admin', () => {
  assert.equal(
    canMutateTargetUser({
      actorId: 1,
      targetId: 1,
      targetCurrentRole: 'super_admin',
      targetCurrentActive: true,
      isDelete: true,
      activeSuperAdminCount: 2,
    }).ok,
    false
  );
  assert.equal(
    canMutateTargetUser({
      actorId: 1,
      targetId: 1,
      targetCurrentRole: 'super_admin',
      targetCurrentActive: true,
      nextRole: 'manager',
      activeSuperAdminCount: 2,
    }).ok,
    false
  );
  assert.equal(
    canMutateTargetUser({
      actorId: 1,
      targetId: 2,
      targetCurrentRole: 'super_admin',
      targetCurrentActive: true,
      nextActive: false,
      activeSuperAdminCount: 1,
    }).ok,
    false
  );
  assert.equal(
    canMutateTargetUser({
      actorId: 1,
      targetId: 2,
      targetCurrentRole: 'super_admin',
      targetCurrentActive: true,
      nextRole: 'manager',
      activeSuperAdminCount: 2,
    }).ok,
    true
  );
});

test('login rate limiter throttles after max failed attempts and resets on success', () => {
  const key = 'test@example.com:127.0.0.1';
  clearLoginFailures(key);
  const start = 1_000_000;
  for (let i = 0; i < 8; i++) {
    assert.equal(checkLoginRateLimit(key, start + i).allowed, true);
    recordFailedLogin(key, start + i);
  }
  const blocked = checkLoginRateLimit(key, start + 100);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec > 0);
  clearLoginFailures(key);
  assert.equal(checkLoginRateLimit(key, start + 100).allowed, true);
});

test('resolveBootstrapConfig parses env and --sync-password without dropping special characters', async () => {
  const { resolveBootstrapConfig } = await import('./bootstrap-admin');
  assert.equal(resolveBootstrapConfig({}), null);

  const basic = resolveBootstrapConfig({
    SUPER_ADMIN_EMAIL: '  Admin@Example.COM ',
    SUPER_ADMIN_PASSWORD: 'pass#word123',
  });
  assert.deepEqual(basic, {
    email: 'admin@example.com',
    password: 'pass#word123',
    name: 'Super Admin',
    syncPassword: false,
  });

  const viaFlag = resolveBootstrapConfig(
    {
      SUPER_ADMIN_EMAIL: 'admin@example.com',
      SUPER_ADMIN_PASSWORD: 'pass#word123',
      SUPER_ADMIN_NAME: 'Owner',
    },
    ['--sync-password'],
  );
  assert.deepEqual(viaFlag, {
    email: 'admin@example.com',
    password: 'pass#word123',
    name: 'Owner',
    syncPassword: true,
  });

  const viaEnv = resolveBootstrapConfig({
    SUPER_ADMIN_EMAIL: 'admin@example.com',
    SUPER_ADMIN_PASSWORD: 'pass#word123',
    SUPER_ADMIN_SYNC_PASSWORD: 'true',
  });
  assert.equal(viaEnv?.syncPassword, true);
});

test('getSafeAdminCallbackUrl accepts internal admin paths and same-origin URLs while blocking loops and external redirects', async () => {
  const { getSafeAdminCallbackUrl } = await import('./admin-callback');
  assert.equal(getSafeAdminCallbackUrl(null), '/admin');
  assert.equal(getSafeAdminCallbackUrl('/admin/bookings'), '/admin/bookings');
  assert.equal(
    getSafeAdminCallbackUrl('https://kaptaiecovalley.com/admin/users?tab=1', 'https://kaptaiecovalley.com'),
    '/admin/users?tab=1',
  );
  assert.equal(
    getSafeAdminCallbackUrl('https://evil.example/admin/users', 'https://kaptaiecovalley.com'),
    '/admin',
  );
  assert.equal(getSafeAdminCallbackUrl('/admin/login?notice=reauth'), '/admin');
  assert.equal(getSafeAdminCallbackUrl('//evil.example/admin'), '/admin');
});


