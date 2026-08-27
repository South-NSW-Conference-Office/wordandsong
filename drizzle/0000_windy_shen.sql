CREATE TYPE "public"."booking_status" AS ENUM('pending', 'confirmed', 'declined', 'cancelled');--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"group_size" integer NOT NULL,
	"status" "booking_status" DEFAULT 'pending' NOT NULL,
	"contact_name" text NOT NULL,
	"contact_email" text NOT NULL,
	"contact_phone" text,
	"organisation" text,
	"function_type" text,
	"notes" text,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reviewed_at" timestamp with time zone,
	"review_note" text
);
--> statement-breakpoint
CREATE INDEX "bookings_status_idx" ON "bookings" USING btree ("status");--> statement-breakpoint
CREATE INDEX "bookings_start_date_idx" ON "bookings" USING btree ("start_date");--> statement-breakpoint

-- A stay must last at least one night. The span is half-open, so a departure on
-- the arrival day is a zero-night booking, not a one-night one.
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_dates_ordered"
  CHECK ("end_date" > "start_date");--> statement-breakpoint

ALTER TABLE "bookings" ADD CONSTRAINT "bookings_group_size_positive"
  CHECK ("group_size" > 0);--> statement-breakpoint

-- Two confirmed bookings may not overlap: the venue is booked whole, so any
-- shared night is a double-booking.
--
-- This is enforced here rather than in the request handler because an
-- application-level check reads the table, decides, then writes — and two
-- confirmations arriving together can both read "no conflict" before either
-- writes. Postgres evaluates this constraint atomically, so the second one
-- fails no matter how the requests interleave.
--
-- The WHERE clause is what makes provisional requests work: pending bookings
-- are ignored entirely, so any number of groups may ask for the same week and
-- staff choose between them. Only confirmation is exclusive.
--
-- '[)' matches the half-open span in the schema: a group departing on the 7th
-- and another arriving on the 7th do not overlap. Range exclusion needs only
-- the built-in gist support for range types, so no extension is required —
-- which also means this works unchanged on Neon.
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_no_overlapping_confirmed"
  EXCLUDE USING gist (daterange("start_date", "end_date", '[)') WITH &&)
  WHERE ("status" = 'confirmed');