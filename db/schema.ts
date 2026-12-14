import { pgTable, serial, text, jsonb, timestamp, integer, boolean } from 'drizzle-orm/pg-core';

export const settings = pgTable('settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const stays = pgTable('stays', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  cat: text('cat').notNull(),
  badgeBn: text('badge_bn').notNull(),
  badgeEn: text('badge_en').notNull(),
  icon: text('icon').notNull(),
  taglineBn: text('tagline_bn').notNull(),
  taglineEn: text('tagline_en').notNull(),
  descBn: jsonb('desc_bn').notNull(),
  descEn: jsonb('desc_en').notNull(),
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
  priceAmt: integer('price_amt').notNull(),
  priceUnitBn: text('price_unit_bn').notNull(),
  priceUnitEn: text('price_unit_en').notNull(),
  pricePrefix: boolean('price_prefix').default(false),
  extraKnow: jsonb('extra_know'), // Array of [icon, [bn, en]]
  extraInc: jsonb('extra_inc'), // Array of [icon, [bn, en]]
});

export const stayUnits = pgTable('stay_units', {
  id: serial('id').primaryKey(),
  stayId: integer('stay_id').references(() => stays.id),
  slug: text('slug').notNull().unique(),
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en').notNull(),
  photos: jsonb('photos').notNull(), // Array of strings
  capBn: text('cap_bn'),
  capEn: text('cap_en'),
  rows: jsonb('rows'), // Array of [label, price, unit_str, is_highlight]
});

export const posters = pgTable('posters', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  bn: text('bn').notNull(),
  en: text('en').notNull(),
  hintBn: text('hint_bn').notNull(),
  hintEn: text('hint_en').notNull(),
});

export const meals = pgTable('meals', {
  id: serial('id').primaryKey(),
  icon: text('icon').notNull(),
  bnTitle: text('bn_title').notNull(),
  enTitle: text('en_title').notNull(),
  bnTime: text('bn_time').notNull(),
  enTime: text('en_time').notNull(),
  bnMenu: text('bn_menu').notNull(),
  enMenu: text('en_menu').notNull(),
});

export const gallery = pgTable('gallery', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  cat: text('cat').notNull(),
  captionBn: text('caption_bn'),
  captionEn: text('caption_en'),
  displayOrder: integer('display_order').default(0),
});

export const faqs = pgTable('faqs', {
  id: serial('id').primaryKey(),
  cat: text('cat').notNull(),
  faqId: text('faq_id').notNull().unique(),
  qBn: text('q_bn').notNull(),
  qEn: text('q_en').notNull(),
  aBn: text('a_bn').notNull(),
  aEn: text('a_en').notNull(),
});

export const teamMembers = pgTable('team_members', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  phone: text('phone').notNull(),
  image: text('image').notNull(),
  displayOrder: integer('display_order').default(0),
});

export const experiences = pgTable('experiences', {
  id: serial('id').primaryKey(),
  photo: text('photo').notNull(),
  icon: text('icon').notNull(),
  bnTitle: text('bn_title').notNull(),
  enTitle: text('en_title').notNull(),
  bnText: text('bn_text').notNull(),
  enText: text('en_text').notNull(),
});

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  staySlug: text('stay_slug').notNull(),
  checkIn: timestamp('check_in').notNull(),
  checkOut: timestamp('check_out').notNull(),
  guests: integer('guests').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  status: text('status').default('pending'),
});

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
});
