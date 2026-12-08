CREATE TABLE `registration_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`reference` text NOT NULL,
	`user_id` text NOT NULL,
	`kind` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`reviewer_id` text,
	`decision_token` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reviewer_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `registration_requests_reference_unique` ON `registration_requests` (`reference`);--> statement-breakpoint
CREATE UNIQUE INDEX `registration_requests_user_id_unique` ON `registration_requests` (`user_id`);
--> statement-breakpoint
INSERT OR IGNORE INTO roles(id,name) VALUES('internship','Internship'),('apprenticeship','Apprenticeship');
--> statement-breakpoint
DROP TRIGGER account_role_valid;
--> statement-breakpoint
CREATE TRIGGER account_role_valid BEFORE INSERT ON user_roles
WHEN EXISTS(SELECT 1 FROM users WHERE id=NEW.user_id AND (
 (account_type='student' AND NEW.role_id NOT IN ('student','member','volunteer','internship','apprenticeship')) OR
 (account_type='employee' AND NEW.role_id NOT IN ('store_employee','staff','editor','donation_manager','volunteer_manager')) OR
 (account_type='admin' AND NEW.role_id!='admin')))
BEGIN SELECT RAISE(ABORT,'Role does not match permanent account type'); END;
