CREATE TABLE `Recipe_Component` (
	`Id` text PRIMARY KEY NOT NULL,
	`RecipeId` text NOT NULL,
	`Name` text NOT NULL,
	`SortOrder` integer NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`RecipeId`) REFERENCES `Recipe_Recipe`(`Id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `Recipe_Component_RecipeId_idx` ON `Recipe_Component` (`RecipeId`);--> statement-breakpoint
ALTER TABLE `Recipe_RecipeIngredient` ADD `ComponentId` text REFERENCES Recipe_Component(Id) ON DELETE cascade;--> statement-breakpoint
ALTER TABLE `Recipe_Step` ADD `ComponentId` text REFERENCES Recipe_Component(Id) ON DELETE cascade;