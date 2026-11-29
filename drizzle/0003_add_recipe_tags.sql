CREATE TABLE `Recipe_RecipeTag` (
	`Id` text PRIMARY KEY NOT NULL,
	`RecipeId` text NOT NULL,
	`TagId` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`RecipeId`) REFERENCES `Recipe_Recipe`(`Id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`TagId`) REFERENCES `Recipe_Tag`(`Id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `Recipe_RecipeTag_RecipeId_TagId_idx` ON `Recipe_RecipeTag` (`RecipeId`,`TagId`);--> statement-breakpoint
CREATE INDEX `Recipe_RecipeTag_TagId_idx` ON `Recipe_RecipeTag` (`TagId`);--> statement-breakpoint
CREATE TABLE `Recipe_Tag` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
