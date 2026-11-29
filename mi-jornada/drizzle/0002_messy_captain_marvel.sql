CREATE TABLE `mj_pets` (
	`owner_id` text PRIMARY KEY NOT NULL,
	`food` integer DEFAULT 60 NOT NULL,
	`fun` integer DEFAULT 60 NOT NULL,
	`care_date` text NOT NULL,
	`fed_date` text,
	`streak` integer DEFAULT 0 NOT NULL,
	`days_fed` integer DEFAULT 0 NOT NULL,
	`last_action_at` integer DEFAULT 0 NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL
);
