CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"reference" text NOT NULL,
	"mode" text NOT NULL,
	"customer_name" text NOT NULL,
	"delivery_address" text,
	"reservation_date" text,
	"reservation_time" text,
	"notes" text,
	"items" jsonb NOT NULL,
	"total" integer NOT NULL,
	"payment" text NOT NULL,
	"receipt_name" text,
	"receipt_type" text,
	"receipt_data" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_reference_unique" UNIQUE("reference")
);
