CREATE TABLE `Travel_Category` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `Travel_PackingItem` (
	`Id` text PRIMARY KEY NOT NULL,
	`TripId` text NOT NULL,
	`CategoryId` text NOT NULL,
	`Name` text NOT NULL,
	`Quantity` text DEFAULT '' NOT NULL,
	`IsPacked` integer DEFAULT false NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`TripId`) REFERENCES `Travel_Trip`(`Id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`CategoryId`) REFERENCES `Travel_Category`(`Id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `Travel_PackingItem_TripId_idx` ON `Travel_PackingItem` (`TripId`);--> statement-breakpoint
CREATE TABLE `Travel_Todo` (
	`Id` text PRIMARY KEY NOT NULL,
	`TripId` text NOT NULL,
	`Name` text NOT NULL,
	`IsDone` integer DEFAULT false NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`TripId`) REFERENCES `Travel_Trip`(`Id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `Travel_Todo_TripId_idx` ON `Travel_Todo` (`TripId`);--> statement-breakpoint
CREATE TABLE `Travel_Trip` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`StartDate` text NOT NULL,
	`EndDate` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
