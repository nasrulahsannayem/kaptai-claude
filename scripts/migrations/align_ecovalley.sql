-- Safe, non-destructive migration for existing MariaDB 10.11+ `ecovalley` database
-- Import this file via phpMyAdmin (Import tab) or mysql CLI.
-- Preserves ALL existing tables and rows (no DROP, TRUNCATE, or DELETE statements).
-- Existing email-only `admin_users` rows default to is_active=0 and password_hash=''
-- so they cannot sign in until an admin password is set via seed script or Super Admin UI.

-- 1. Extend `admin_users` for email/password auth + RBAC
ALTER TABLE `admin_users`
  ADD COLUMN IF NOT EXISTS `name` varchar(191) NOT NULL DEFAULT 'Admin',
  ADD COLUMN IF NOT EXISTS `password_hash` text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS `role` varchar(32) NOT NULL DEFAULT 'viewer',
  ADD COLUMN IF NOT EXISTS `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`permissions`)),
  ADD COLUMN IF NOT EXISTS `is_active` tinyint(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS `token_version` int(11) NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS `must_change_password` tinyint(1) NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS `last_login_at` timestamp NULL DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  ADD COLUMN IF NOT EXISTS `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  ADD COLUMN IF NOT EXISTS `created_by_id` int(11) DEFAULT NULL;

-- Ensure existing rows with NULL permissions receive an empty JSON object
UPDATE `admin_users`
SET `permissions` = '{}'
WHERE `permissions` IS NULL;

-- 2. Create `admin_audit_logs` (separate from legacy `audit_logs`, which remains untouched)
CREATE TABLE IF NOT EXISTS `admin_audit_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `actor_user_id` int(11) DEFAULT NULL,
  `target_user_id` int(11) DEFAULT NULL,
  `action` varchar(64) NOT NULL,
  `summary` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_admin_audit_created_at` (`created_at`),
  KEY `idx_admin_audit_actor` (`actor_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Add optional nullable metadata columns to existing `bookings` table
-- All 18 existing live columns remain untouched and fully compatible.
ALTER TABLE `bookings`
  ADD COLUMN IF NOT EXISTS `stay_slug` varchar(191) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `guests` int(11) DEFAULT NULL;
