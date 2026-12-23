-- Packing categories for the Travel module. Not mirrored in code: nothing refers to them by Id.
-- Never change an existing Id; add new rows in a new migration.
-- CreateDate and ModifiedDate are set to the time the migration runs, in the same ISO 8601 UTC format the app
-- writes. Each row is a millisecond after the one before, because the app lists categories in creation order.
INSERT INTO `Travel_Category` (`Id`, `Name`, `CreateDate`, `ModifiedDate`) VALUES
	('ea6113a0-f1b0-40da-91c8-5bb02819d7b2', 'Clothes', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.000 seconds'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.000 seconds')),
	('8ad1d03c-6617-4e6b-89fc-97c2d03efbb4', 'Toiletries', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.001 seconds'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.001 seconds')),
	('9b1459df-ca71-4211-8de1-419f3ad32878', 'Documents', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.002 seconds'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.002 seconds')),
	('bb00dda0-dffa-443c-b791-ddeec440302c', 'Electronics', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.003 seconds'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.003 seconds')),
	('fa46a19a-d5f7-4eb5-960f-d0a548ef2024', 'Health', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.004 seconds'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.004 seconds')),
	('7cadaa31-6049-43c7-b443-dcbb09b97202', 'Other', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.005 seconds'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+0.005 seconds'));
