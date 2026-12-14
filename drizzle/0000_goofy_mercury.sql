CREATE TABLE IF NOT EXISTS "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "bookings" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"stay_slug" text NOT NULL,
	"check_in" timestamp NOT NULL,
	"check_out" timestamp NOT NULL,
	"guests" integer NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"status" text DEFAULT 'pending'
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "experiences" (
	"id" serial PRIMARY KEY NOT NULL,
	"photo" text NOT NULL,
	"icon" text NOT NULL,
	"bn_title" text NOT NULL,
	"en_title" text NOT NULL,
	"bn_text" text NOT NULL,
	"en_text" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "faqs" (
	"id" serial PRIMARY KEY NOT NULL,
	"cat" text NOT NULL,
	"faq_id" text NOT NULL,
	"q_bn" text NOT NULL,
	"q_en" text NOT NULL,
	"a_bn" text NOT NULL,
	"a_en" text NOT NULL,
	CONSTRAINT "faqs_faq_id_unique" UNIQUE("faq_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "gallery" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"cat" text NOT NULL,
	"caption_bn" text,
	"caption_en" text,
	"display_order" integer DEFAULT 0,
	CONSTRAINT "gallery_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meals" (
	"id" serial PRIMARY KEY NOT NULL,
	"icon" text NOT NULL,
	"bn_title" text NOT NULL,
	"en_title" text NOT NULL,
	"bn_time" text NOT NULL,
	"en_time" text NOT NULL,
	"bn_menu" text NOT NULL,
	"en_menu" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "posters" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"bn" text NOT NULL,
	"en" text NOT NULL,
	"hint_bn" text NOT NULL,
	"hint_en" text NOT NULL,
	CONSTRAINT "posters_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "settings_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "stay_units" (
	"id" serial PRIMARY KEY NOT NULL,
	"stay_id" integer,
	"slug" text NOT NULL,
	"name_bn" text NOT NULL,
	"name_en" text NOT NULL,
	"photos" jsonb NOT NULL,
	"cap_bn" text,
	"cap_en" text,
	"rows" jsonb,
	CONSTRAINT "stay_units_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "stays" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"cat" text NOT NULL,
	"badge_bn" text NOT NULL,
	"badge_en" text NOT NULL,
	"icon" text NOT NULL,
	"tagline_bn" text NOT NULL,
	"tagline_en" text NOT NULL,
	"desc_bn" jsonb NOT NULL,
	"desc_en" jsonb NOT NULL,
	"cap_bn" text,
	"cap_en" text,
	"attached" boolean DEFAULT false,
	"wash_bn" text,
	"wash_en" text,
	"power_bn" text,
	"power_en" text,
	"wifi_bn" text,
	"wifi_en" text,
	"charge_bn" text,
	"charge_en" text,
	"price_amt" integer NOT NULL,
	"price_unit_bn" text NOT NULL,
	"price_unit_en" text NOT NULL,
	"price_prefix" boolean DEFAULT false,
	"extra_know" jsonb,
	"extra_inc" jsonb,
	CONSTRAINT "stays_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "team_members" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"role" text NOT NULL,
	"phone" text NOT NULL,
	"image" text NOT NULL,
	"display_order" integer DEFAULT 0
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "stay_units" ADD CONSTRAINT "stay_units_stay_id_stays_id_fk" FOREIGN KEY ("stay_id") REFERENCES "public"."stays"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
