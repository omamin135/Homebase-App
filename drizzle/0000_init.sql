CREATE TABLE `Core_Setting` (
	`Id` text PRIMARY KEY NOT NULL,
	`SettingKey` text NOT NULL,
	`SettingValue` text,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `Core_Setting_SettingKey_unique` ON `Core_Setting` (`SettingKey`);--> statement-breakpoint
CREATE TABLE `Recipe_Ingredient` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`DefaultUnitId` text,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`DefaultUnitId`) REFERENCES `Recipe_Unit`(`Id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `Recipe_Recipe` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`Description` text DEFAULT '' NOT NULL,
	`Servings` integer,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `Recipe_RecipeIngredient` (
	`Id` text PRIMARY KEY NOT NULL,
	`RecipeId` text NOT NULL,
	`IngredientId` text NOT NULL,
	`UnitId` text,
	`Quantity` real,
	`Note` text DEFAULT '' NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`RecipeId`) REFERENCES `Recipe_Recipe`(`Id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`IngredientId`) REFERENCES `Recipe_Ingredient`(`Id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`UnitId`) REFERENCES `Recipe_Unit`(`Id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `Recipe_RecipeIngredient_RecipeId_idx` ON `Recipe_RecipeIngredient` (`RecipeId`);--> statement-breakpoint
CREATE TABLE `Recipe_Step` (
	`Id` text PRIMARY KEY NOT NULL,
	`RecipeId` text NOT NULL,
	`SortOrder` integer NOT NULL,
	`Text` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`RecipeId`) REFERENCES `Recipe_Recipe`(`Id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `Recipe_Step_RecipeId_idx` ON `Recipe_Step` (`RecipeId`);--> statement-breakpoint
CREATE TABLE `Recipe_Unit` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`Abbreviation` text NOT NULL,
	`UnitKindId` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`UnitKindId`) REFERENCES `Recipe_UnitKind`(`Id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `Recipe_UnitKind` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
