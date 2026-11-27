-- Seed rows for Recipe_UnitKind and Recipe_Unit. Ids are fixed and mirrored in
-- src/modules/recipe/unit-ids.ts. Never change an existing Id; add new rows in a new migration.
-- CreateDate and ModifiedDate are set to the time the migration runs, in the same ISO 8601 UTC format the app writes.
INSERT INTO `Recipe_UnitKind` (`Id`, `Name`, `CreateDate`, `ModifiedDate`) VALUES
	('93e4ced2-6b33-440f-bd9f-284d35ac1fe6', 'Weight', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('9ffe6370-05ea-4bad-aee1-a535d467da5e', 'Volume', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('ae334b62-0d81-4888-b713-925ae1945454', 'Count', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
--> statement-breakpoint
INSERT INTO `Recipe_Unit` (`Id`, `Name`, `Abbreviation`, `UnitKindId`, `CreateDate`, `ModifiedDate`) VALUES
	('1f411552-46c1-45d5-ae76-5b13147731a9', 'Gram', 'g', '93e4ced2-6b33-440f-bd9f-284d35ac1fe6', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('0816f05f-493a-47d8-86db-81a48987e9ad', 'Kilogram', 'kg', '93e4ced2-6b33-440f-bd9f-284d35ac1fe6', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('26f78682-fb5f-400d-8a50-77e25b114266', 'Ounce', 'oz', '93e4ced2-6b33-440f-bd9f-284d35ac1fe6', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('e35b5586-c5b4-4006-a895-e3b5cf4c39ad', 'Pound', 'lb', '93e4ced2-6b33-440f-bd9f-284d35ac1fe6', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('7fc2d844-4e9c-4bb9-ae08-198802cceecb', 'Milliliter', 'ml', '9ffe6370-05ea-4bad-aee1-a535d467da5e', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('3cf08043-3b66-4fca-9eb6-b8214a46a79e', 'Liter', 'l', '9ffe6370-05ea-4bad-aee1-a535d467da5e', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('7ff96b79-3d78-4715-8db8-aeeb4968d60e', 'Teaspoon', 'tsp', '9ffe6370-05ea-4bad-aee1-a535d467da5e', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('548ba0e4-e0e6-4d4c-90a7-52a89f5bfacd', 'Tablespoon', 'tbsp', '9ffe6370-05ea-4bad-aee1-a535d467da5e', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('f6345c06-9d23-49c1-82cc-dd97b3c37fc8', 'Cup', 'cup', '9ffe6370-05ea-4bad-aee1-a535d467da5e', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('1f8b4de3-39d4-43ab-8610-150623ea8bcc', 'Pinch', 'pinch', 'ae334b62-0d81-4888-b713-925ae1945454', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('4d4ffa47-fed7-48cd-9f1c-048c41eb98da', 'Piece', 'piece', 'ae334b62-0d81-4888-b713-925ae1945454', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
