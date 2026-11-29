CREATE TABLE `month_closures` (
	`owner_id` text NOT NULL,
	`month` text NOT NULL,
	`status` text NOT NULL,
	`change_id` text,
	`snapshot` text NOT NULL,
	`closed_at` text NOT NULL,
	PRIMARY KEY(`owner_id`, `month`)
);
--> statement-breakpoint
CREATE TABLE `gmail_connections` (
	`owner_id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`secret_blob` text NOT NULL,
	`refresh_blob` text,
	`email` text,
	`enabled` integer DEFAULT 1 NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`last_synced` text,
	`last_error` text
);
--> statement-breakpoint
CREATE TABLE `journal_history` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`revision` integer NOT NULL,
	`created_at` text NOT NULL,
	`actor` text NOT NULL,
	`summary` text NOT NULL,
	`details` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `gmail_oauth_states` (
	`state_hash` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`verifier_blob` text NOT NULL,
	`expires_at` text NOT NULL,
	`connection_version` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `deleted_records` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`date` text NOT NULL,
	`record` text NOT NULL,
	`deleted_at` text NOT NULL,
	`restored_at` text
);
--> statement-breakpoint
ALTER TABLE `journals` ADD `last_write_id` text;