CREATE TABLE IF NOT EXISTS `push_subscriptions` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`endpoint` text NOT NULL UNIQUE,
	`p256dh` text NOT NULL,
	`auth` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `push_subscriptions_owner` ON `push_subscriptions` (`owner_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `push_log` (
	`owner_id` text NOT NULL,
	`key` text NOT NULL,
	`sent_at` text NOT NULL,
	PRIMARY KEY(`owner_id`,`key`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `calendar_tokens` (
	`owner_id` text PRIMARY KEY NOT NULL,
	`token` text NOT NULL UNIQUE,
	`created_at` text NOT NULL
);
