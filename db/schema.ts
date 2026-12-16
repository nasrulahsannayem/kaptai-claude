import { mysqlTable, int, varchar, text, json, timestamp, boolean } from 'drizzle-orm/mysql-core';

export const settings = mysqlTable('settings', {
  id: int('id').autoincrement().primaryKey(),
  key: varchar('key', { length: 191 }).notNull().unique(),
  value: json('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const stays = mysqlTable('stays', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 191 }).notNull().unique(),
  cat: text('cat').notNull(),
  badgeBn: text('badge_bn').notNull(),
  badgeEn: text('badge_en').notNull(),
  icon: text('icon').notNull(),
  taglineBn: text('tagline_bn').notNull(),
  taglineEn: text('tagline_en').notNull(),
  descBn: json('desc_bn').notNull(),
  descEn: json('desc_en').notNull(),
  capBn: text('cap_bn'),
  capEn: text('cap_en'),
  attached: boolean('attached').default(false),
  washBn: text('wash_bn'),
  washEn: text('wash_en'),
  powerBn: text('power_bn'),
  powerEn: text('power_en'),
  wifiBn: text('wifi_bn'),
  wifiEn: text('wifi_en'),
  chargeBn: text('charge_bn'),
  chargeEn: text('charge_en'),
  priceAmt: int('price_amt').notNull(),
  priceUnitBn: text('price_unit_bn').notNull(),
  priceUnitEn: text('price_unit_en').notNull(),
  pricePrefix: boolean('price_prefix').default(false),
  extraKnow: json('extra_know'), // Array of [icon, [bn, en]]
  extraInc: json('extra_inc'), // Array of [icon, [bn, en]]
});

export const stayUnits = mysqlTable('stay_units', {
  id: int('id').autoincrement().primaryKey(),
  stayId: int('stay_id').references(() => stays.id),
  slug: varchar('slug', { length: 191 }).notNull().unique(),
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en').notNull(),
  photos: json('photos').notNull(), // Array of strings
  capBn: text('cap_bn'),
  capEn: text('cap_en'),
  rows: json('rows'), // Array of [label, price, unit_str, is_highlight]
});

export const posters = mysqlTable('posters', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 191 }).notNull().unique(),
  bn: text('bn').notNull(),
  en: text('en').notNull(),
  hintBn: text('hint_bn').notNull(),
  hintEn: text('hint_en').notNull(),
});

export const meals = mysqlTable('meals', {
  id: int('id').autoincrement().primaryKey(),
  icon: text('icon').notNull(),
  bnTitle: text('bn_title').notNull(),
  enTitle: text('en_title').notNull(),
  bnTime: text('bn_time').notNull(),
  enTime: text('en_time').notNull(),
  bnMenu: text('bn_menu').notNull(),
  enMenu: text('en_menu').notNull(),
});

export const gallery = mysqlTable('gallery', {
  id: int('id').autoincrement().primaryKey(),
  key: varchar('key', { length: 191 }).notNull().unique(),
  cat: text('cat').notNull(),
  captionBn: text('caption_bn'),
  captionEn: text('caption_en'),
  displayOrder: int('display_order').default(0),
});

export const faqs = mysqlTable('faqs', {
  id: int('id').autoincrement().primaryKey(),
  cat: text('cat').notNull(),
  faqId: varchar('faq_id', { length: 191 }).notNull().unique(),
  qBn: text('q_bn').notNull(),
  qEn: text('q_en').notNull(),
  aBn: text('a_bn').notNull(),
  aEn: text('a_en').notNull(),
});

export const teamMembers = mysqlTable('team_members', {
  id: int('id').autoincrement().primaryKey(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  phone: text('phone').notNull(),
  image: text('image').notNull(),
  displayOrder: int('display_order').default(0),
});

export const experiences = mysqlTable('experiences', {
  id: int('id').autoincrement().primaryKey(),
  photo: text('photo').notNull(),
  icon: text('icon').notNull(),
  bnTitle: text('bn_title').notNull(),
  enTitle: text('en_title').notNull(),
  bnText: text('bn_text').notNull(),
  enText: text('en_text').notNull(),
});

export const bookings = mysqlTable('bookings', {
  id: int('id').autoincrement().primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  staySlug: text('stay_slug').notNull(),
  checkIn: timestamp('check_in').notNull(),
  checkOut: timestamp('check_out').notNull(),
  guests: int('guests').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  status: text('status').default('pending'),
});

export const adminUsers = mysqlTable('admin_users', {
  id: int('id').autoincrement().primaryKey(),
  email: varchar('email', { length: 191 }).notNull().unique(),
});
