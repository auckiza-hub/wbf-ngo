CREATE TABLE IF NOT EXISTS `store_checkouts` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`dedupe` text NOT NULL,
	`fingerprint` text NOT NULL,
	`provider_id` text,
	`payment_id` text,
	`currency` text DEFAULT 'INR' NOT NULL,
	`mode` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `store_orders`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `store_checkouts_order_id_unique` ON `store_checkouts` (`order_id`);--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `store_checkouts_dedupe_unique` ON `store_checkouts` (`dedupe`);--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `store_checkouts_provider_id_unique` ON `store_checkouts` (`provider_id`);--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `store_checkouts_payment_id_unique` ON `store_checkouts` (`payment_id`);
CREATE TRIGGER IF NOT EXISTS store_reserve_stock BEFORE INSERT ON store_items
WHEN (SELECT status FROM store_orders WHERE id=NEW.order_id)='payment_pending'
BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM content WHERE id=NEW.product_id AND json_type(data,'$.stock')='integer' AND json_extract(data,'$.stock')<NEW.quantity) THEN RAISE(ABORT,'Insufficient product stock') END;
 UPDATE content SET data=json_set(data,'$.stock',json_extract(data,'$.stock')-NEW.quantity) WHERE id=NEW.product_id AND json_type(data,'$.stock')='integer';
END;
CREATE TRIGGER IF NOT EXISTS store_release_stock AFTER UPDATE OF status ON store_orders
WHEN OLD.status='payment_pending' AND NEW.status IN ('cancelled','expired')
BEGIN
 UPDATE content SET data=json_set(data,'$.stock',json_extract(data,'$.stock')+(SELECT SUM(quantity) FROM store_items WHERE order_id=NEW.id AND product_id=content.id)) WHERE id IN(SELECT product_id FROM store_items WHERE order_id=NEW.id) AND json_type(data,'$.stock')='integer';
END;
CREATE TRIGGER IF NOT EXISTS store_late_capture BEFORE UPDATE OF status ON store_orders
WHEN NEW.status='paid' AND OLD.status IN ('cancelled','expired')
BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM store_items i JOIN content c ON c.id=i.product_id WHERE i.order_id=NEW.id AND json_type(c.data,'$.stock')='integer' AND json_extract(c.data,'$.stock')<i.quantity) THEN RAISE(ABORT,'Insufficient product stock') END;
 UPDATE content SET data=json_set(data,'$.stock',json_extract(data,'$.stock')-(SELECT SUM(quantity) FROM store_items WHERE order_id=NEW.id AND product_id=content.id)) WHERE id IN(SELECT product_id FROM store_items WHERE order_id=NEW.id) AND json_type(data,'$.stock')='integer';
END;
