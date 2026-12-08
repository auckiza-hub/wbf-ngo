ALTER TABLE `users` ADD `account_type` text DEFAULT 'student' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `employee_id` text;--> statement-breakpoint
CREATE UNIQUE INDEX `users_employee_id_unique` ON `users` (`employee_id`);
--> statement-breakpoint
INSERT OR IGNORE INTO roles(id,name) VALUES('student','Student');
--> statement-breakpoint
UPDATE users SET account_type=CASE
 WHEN EXISTS(SELECT 1 FROM user_roles WHERE user_id=users.id AND role_id='admin') THEN 'admin'
 WHEN EXISTS(SELECT 1 FROM user_roles WHERE user_id=users.id AND role_id IN ('store_employee','staff','editor','donation_manager','volunteer_manager')) THEN 'employee'
 ELSE 'student' END;
--> statement-breakpoint
UPDATE users SET employee_id='WBF-' || upper(replace(id,'-','')) WHERE account_type='employee';
--> statement-breakpoint
INSERT OR IGNORE INTO user_roles(id,user_id,role_id) SELECT 'student-' || id,id,'student' FROM users WHERE account_type='student';
--> statement-breakpoint
DELETE FROM user_roles WHERE user_id IN (SELECT id FROM users WHERE account_type='employee') AND role_id IN ('student','member','volunteer');
--> statement-breakpoint
CREATE TRIGGER account_type_immutable BEFORE UPDATE OF account_type ON users
WHEN NEW.account_type != OLD.account_type BEGIN SELECT RAISE(ABORT,'Account base type cannot be changed'); END;
--> statement-breakpoint
CREATE TRIGGER account_type_valid BEFORE INSERT ON users
WHEN NEW.account_type NOT IN ('student','employee','admin') OR (NEW.account_type='employee' AND (NEW.employee_id IS NULL OR NEW.employee_id NOT LIKE 'WBF-%'))
OR (NEW.account_type!='employee' AND NEW.employee_id IS NOT NULL)
BEGIN SELECT RAISE(ABORT,'Invalid account identity'); END;
--> statement-breakpoint
CREATE TRIGGER student_role_permanent BEFORE DELETE ON user_roles
WHEN OLD.role_id='student' AND EXISTS(SELECT 1 FROM users WHERE id=OLD.user_id AND account_type='student')
BEGIN SELECT RAISE(ABORT,'Student base role cannot be removed'); END;
--> statement-breakpoint
CREATE TRIGGER account_role_valid BEFORE INSERT ON user_roles
WHEN EXISTS(SELECT 1 FROM users WHERE id=NEW.user_id AND (
 (account_type='student' AND NEW.role_id NOT IN ('student','member','volunteer')) OR
 (account_type='employee' AND NEW.role_id NOT IN ('store_employee','staff','editor','donation_manager','volunteer_manager')) OR
 (account_type='admin' AND NEW.role_id!='admin')))
BEGIN SELECT RAISE(ABORT,'Role does not match permanent account type'); END;
