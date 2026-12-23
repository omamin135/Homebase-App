CREATE TABLE `Shopping_Item` (
	`Id` text PRIMARY KEY NOT NULL,
	`Name` text NOT NULL,
	`Quantity` text DEFAULT '' NOT NULL,
	`Note` text DEFAULT '' NOT NULL,
	`IsChecked` integer DEFAULT false NOT NULL,
	`CreateDate` text NOT NULL,
	`ModifiedDate` text NOT NULL
);
