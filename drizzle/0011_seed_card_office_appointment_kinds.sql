-- Two more phone kinds for Card_ContactKind (doctors' offices list an office line
-- and an appointments line). Ids are fixed and mirrored in src/modules/card/contact-kind-ids.ts.
INSERT INTO `Card_ContactKind` (`Id`, `Name`, `CreateDate`, `ModifiedDate`) VALUES
	('d25916f6-9e96-4de4-836b-44f67d45d58a', 'Office', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('c87bb51b-73ec-46ca-ba2c-e775d8f1c945', 'Appointments', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
