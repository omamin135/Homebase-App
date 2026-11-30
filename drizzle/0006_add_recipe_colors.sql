CREATE TABLE `Recipe_Color` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
--> statement-breakpoint
ALTER TABLE `Recipe_Folder` ADD `ColorId` text REFERENCES Recipe_Color(Id);--> statement-breakpoint
ALTER TABLE `Recipe_Tag` ADD `ColorId` text REFERENCES Recipe_Color(Id);