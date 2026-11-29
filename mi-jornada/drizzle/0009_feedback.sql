CREATE TABLE IF NOT EXISTS `feedback` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`email` text,
	`body` text NOT NULL,
	`page` text,
	`user_agent` text,
	`created_at` text NOT NULL
);
