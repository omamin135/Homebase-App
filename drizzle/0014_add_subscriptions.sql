CREATE TABLE `Subscription_Category` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `Subscription_IntervalUnit` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `Subscription_Status` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `Subscription_Subscription` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`PriceCents` integer NOT NULL,
	`IntervalCount` integer NOT NULL,
	`IntervalUnitId` text NOT NULL,
	`BillingDate` text NOT NULL,
	`HasTrial` integer DEFAULT false NOT NULL,
	`StatusId` text NOT NULL,
	`CategoryId` text,
	`PaymentMethod` text DEFAULT '' NOT NULL,
	`Notes` text DEFAULT '' NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`IntervalUnitId`) REFERENCES `Subscription_IntervalUnit`(`Id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`StatusId`) REFERENCES `Subscription_Status`(`Id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`CategoryId`) REFERENCES `Subscription_Category`(`Id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `Subscription_Subscription_CategoryId_idx` ON `Subscription_Subscription` (`CategoryId`);