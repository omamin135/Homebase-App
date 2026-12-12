CREATE TABLE `Card_Card` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`JobTitle` text DEFAULT '' NOT NULL,
	`Company` text DEFAULT '' NOT NULL,
	`Address` text DEFAULT '' NOT NULL,
	`MetAt` text DEFAULT '' NOT NULL,
	`Notes` text DEFAULT '' NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `Card_ContactKind` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `Card_ContactMethod` (
	`Id` text PRIMARY KEY NOT NULL,
	`CardId` text NOT NULL,
	`ContactKindId` text NOT NULL,
	`Value` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`CardId`) REFERENCES `Card_Card`(`Id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`ContactKindId`) REFERENCES `Card_ContactKind`(`Id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `Card_ContactMethod_CardId_idx` ON `Card_ContactMethod` (`CardId`);--> statement-breakpoint
CREATE TABLE `Card_Image` (
	`Id` text PRIMARY KEY NOT NULL,
	`CardId` text NOT NULL,
	`IsBack` integer NOT NULL,
	`ImageData` blob NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`CardId`) REFERENCES `Card_Card`(`Id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `Card_Image_CardId_IsBack_idx` ON `Card_Image` (`CardId`,`IsBack`);