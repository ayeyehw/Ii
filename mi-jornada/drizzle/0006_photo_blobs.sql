CREATE TABLE IF NOT EXISTS `mj_blobs` (
	`id` text PRIMARY KEY NOT NULL,
	`mime` text NOT NULL,
	`data` blob NOT NULL
);
