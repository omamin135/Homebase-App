CREATE TABLE `Recipe_Folder` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `Recipe_FolderTag` (
	`Id` text PRIMARY KEY NOT NULL,
	`FolderId` text NOT NULL,
	`TagId` text NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL,
	FOREIGN KEY (`FolderId`) REFERENCES `Recipe_Folder`(`Id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`TagId`) REFERENCES `Recipe_Tag`(`Id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `Recipe_FolderTag_FolderId_TagId_idx` ON `Recipe_FolderTag` (`FolderId`,`TagId`);--> statement-breakpoint
CREATE INDEX `Recipe_FolderTag_TagId_idx` ON `Recipe_FolderTag` (`TagId`);