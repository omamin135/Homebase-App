-- Seed rows for Card_ContactKind. Ids are fixed and mirrored in
-- src/modules/card/contact-kind-ids.ts. Never change an existing Id; add new rows in a new migration.
-- CreateDate and ModifiedDate are set to the time the migration runs, in the same ISO 8601 UTC format the app writes.
INSERT INTO `Card_ContactKind` (`Id`, `Name`, `CreateDate`, `ModifiedDate`) VALUES
	('9ec91be8-8863-4a76-8ba6-d1b882448af5', 'Mobile', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('5dd4f12f-504f-44fd-b28b-37d29e8855bc', 'Work phone', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('11146ee1-8f5e-45ee-b11e-f7b3a89a6736', 'Home phone', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('80f69979-91ca-4d00-a8e4-0e6204283119', 'Fax', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('e2160ae7-1b7a-4c5d-9365-d9e4aaa26867', 'Email', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('c2a91088-0058-4fc8-a59c-12528b6595d4', 'Website', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
