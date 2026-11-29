-- Starter tags for Recipe_Tag. This is starting data, not reference data: the user
-- can add more (saving a recipe creates any new tag name) and no code refers to
-- these rows by Id, so they are not mirrored in constants. Never change an existing
-- Id; add new rows in a new migration.
-- CreateDate and ModifiedDate are set to the time the migration runs, in the same ISO 8601 UTC format the app writes.
INSERT INTO `Recipe_Tag` (`Id`, `Name`, `CreateDate`, `ModifiedDate`) VALUES
	('8512ddb3-47ba-4652-90f0-e11d0fd37167', 'Breakfast', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('55b60e4b-8f8a-4e36-8631-dec28a08eeda', 'Lunch', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('8f5aa8de-1018-44a3-a4ce-94ff982abcc4', 'Dinner', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('2267ce8a-23d1-43f7-a4e2-e4ee4f61c257', 'Dessert', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('5738e7d2-d77f-496a-b27b-6dbc8fa235df', 'Quick', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('dc130ae3-62ca-4000-a933-53bc0ab3fb33', 'Vegetarian', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('49c767fb-83de-4911-aea9-c53a29cf2bf3', 'Meal prep', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
