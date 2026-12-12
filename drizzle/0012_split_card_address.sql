ALTER TABLE `Card_Card` ADD `AddressLine1` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `Card_Card` ADD `AddressLine2` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `Card_Card` ADD `City` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `Card_Card` ADD `State` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `Card_Card` ADD `PostalCode` text DEFAULT '' NOT NULL;--> statement-breakpoint
-- Addresses typed before the split keep their text in the first line, to tidy up by hand.
UPDATE `Card_Card` SET `AddressLine1` = `Address` WHERE `Address` <> '';
