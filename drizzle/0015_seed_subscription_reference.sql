-- Seed rows for the Subscriptions module's reference tables. Status and interval
-- unit Ids are fixed and mirrored in src/modules/subscription/reference-ids.ts.
-- Never change an existing Id; add new rows in a new migration.
-- CreateDate and ModifiedDate are set to the time the migration runs, in the same ISO 8601 UTC format the app writes.
INSERT INTO `Subscription_Status` (`Id`, `Name`, `CreateDate`, `ModifiedDate`) VALUES
	('652514f4-734d-4709-8eca-952e37d511d6', 'Active', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('87372ff0-c4c4-437e-ab83-76f4afa1a24f', 'Paused', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('2957d924-7372-4f5a-9ebe-a33956b64899', 'Cancelled', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
--> statement-breakpoint
INSERT INTO `Subscription_IntervalUnit` (`Id`, `Name`, `CreateDate`, `ModifiedDate`) VALUES
	('b923f582-69b9-4791-9277-299cb01be604', 'Week', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('0ff878c5-8923-4d5a-9170-afe08829bfc1', 'Month', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('87931942-b039-4dc0-bece-7aca027918f9', 'Year', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
--> statement-breakpoint
-- Starter categories the user can add to. Not mirrored in code: nothing refers to them by Id.
-- They have no colour column: the UI gives each category a colour from its place in creation order.
INSERT INTO `Subscription_Category` (`Id`, `Name`, `CreateDate`, `ModifiedDate`) VALUES
	('afd42d12-6b56-4d51-8ad4-8c4058768abf', 'Streaming', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('5a67ba98-ccd0-4427-999a-9704b35633b1', 'Music', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('fb8ab98e-3126-4fd6-89ca-c84ae3470f47', 'Software', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('fed5f004-559d-46c8-8e47-f5ca711d615a', 'Fitness', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('a9b894c3-1dab-475e-a0b6-2ca9ab3bacc0', 'Shopping', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('b48c08b0-1a17-4c2d-9e89-276b8ad8035e', 'Cloud & web', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('cfb04ab3-a972-49ab-91f8-a8a5b97c0e3c', 'Utilities', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('487e9087-9b72-4389-b943-0401195d4869', 'News', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
