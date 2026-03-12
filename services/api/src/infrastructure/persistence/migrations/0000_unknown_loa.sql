CREATE TABLE "platform" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"name" varchar(500) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"platform_id" varchar(255) NOT NULL,
	"first_name" varchar(255) NOT NULL,
	"last_name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE INDEX "idx_users_platform_id" ON "users" USING btree ("platform_id");--> statement-breakpoint
CREATE INDEX "idx_users_email" ON "users" USING btree ("email");