CREATE TABLE IF NOT EXISTS `call_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`token` varchar(40) NOT NULL,
	`name` varchar(120) NOT NULL,
	`company` varchar(160) NOT NULL,
	`email` varchar(320) NOT NULL,
	`hiringFor` varchar(160) NOT NULL DEFAULT '',
	`note` text,
	`slotStart` timestamp NOT NULL,
	`status` enum('requested','confirmed','done','declined','cancelled') NOT NULL DEFAULT 'requested',
	`confirmedStart` timestamp,
	`ownerMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `call_requests_id` PRIMARY KEY(`id`),
	CONSTRAINT `call_requests_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(80) NOT NULL,
	`title` varchar(120) NOT NULL,
	`client` varchar(160) NOT NULL DEFAULT '',
	`category` enum('branding','packaging','web') NOT NULL,
	`year` int NOT NULL,
	`summary` varchar(240) NOT NULL DEFAULT '',
	`background` text NOT NULL,
	`role` text NOT NULL,
	`process` json NOT NULL,
	`results` json NOT NULL,
	`coverImage` varchar(600) NOT NULL DEFAULT '',
	`art` varchar(20) NOT NULL DEFAULT 'tea',
	`color` varchar(20) NOT NULL DEFAULT 'paper',
	`position` int NOT NULL DEFAULT 0,
	`published` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`),
	CONSTRAINT `projects_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `site_settings` (
	`id` int NOT NULL,
	`openToWork` boolean NOT NULL DEFAULT true,
	`availabilityNote` varchar(160) NOT NULL DEFAULT '',
	`seedVersion` int NOT NULL DEFAULT 0,
	`claimCodeHash` varchar(128),
	`claimExpiresAt` timestamp,
	`claimAttempts` int NOT NULL DEFAULT 0,
	`claimSentAt` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `site_settings_id` PRIMARY KEY(`id`)
);
