-- Reference rows for Recipe_Color, mirrored in src/modules/recipe/color-ids.ts.
-- Never change an existing Id; add new rows in a new migration. The shades
-- themselves are theme tokens, matched to these rows by Id in the app.
INSERT INTO `Recipe_Color` (`Id`, `Name`, `CreateDate`, `ModifiedDate`) VALUES
	('bbddd60a-fc19-4ea0-9f78-b84d34b2fd6b', 'Blue', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('6ae202d8-55a3-459e-917b-b59f079a548d', 'Terracotta', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('d2d4d3ae-6ced-4e5b-a529-a540bf44208a', 'Teal', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('5751a3b9-acfc-4112-97a1-918648b53c2f', 'Amber', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('e915ae18-2faa-4fed-a2fa-6d44cfa03545', 'Lavender', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('d110a215-674c-4494-a305-641f1e4135cc', 'Rose', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	('9b7bd558-f351-45cd-97b3-b045c2b01573', 'Sage', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
--> statement-breakpoint
-- Starter tags (seeded in 0004) each get their own colour.
UPDATE `Recipe_Tag` SET `ColorId` = CASE `Id`
	WHEN '8512ddb3-47ba-4652-90f0-e11d0fd37167' THEN '5751a3b9-acfc-4112-97a1-918648b53c2f' -- Breakfast: Amber
	WHEN '55b60e4b-8f8a-4e36-8631-dec28a08eeda' THEN 'd2d4d3ae-6ced-4e5b-a529-a540bf44208a' -- Lunch: Teal
	WHEN '8f5aa8de-1018-44a3-a4ce-94ff982abcc4' THEN '6ae202d8-55a3-459e-917b-b59f079a548d' -- Dinner: Terracotta
	WHEN '2267ce8a-23d1-43f7-a4e2-e4ee4f61c257' THEN 'd110a215-674c-4494-a305-641f1e4135cc' -- Dessert: Rose
	WHEN '5738e7d2-d77f-496a-b27b-6dbc8fa235df' THEN 'bbddd60a-fc19-4ea0-9f78-b84d34b2fd6b' -- Quick: Blue
	WHEN 'dc130ae3-62ca-4000-a933-53bc0ab3fb33' THEN '9b7bd558-f351-45cd-97b3-b045c2b01573' -- Vegetarian: Sage
	WHEN '49c767fb-83de-4911-aea9-c53a29cf2bf3' THEN 'e915ae18-2faa-4fed-a2fa-6d44cfa03545' -- Meal prep: Lavender
END
WHERE `Id` IN ('8512ddb3-47ba-4652-90f0-e11d0fd37167', '55b60e4b-8f8a-4e36-8631-dec28a08eeda', '8f5aa8de-1018-44a3-a4ce-94ff982abcc4', '2267ce8a-23d1-43f7-a4e2-e4ee4f61c257', '5738e7d2-d77f-496a-b27b-6dbc8fa235df', 'dc130ae3-62ca-4000-a933-53bc0ab3fb33', '49c767fb-83de-4911-aea9-c53a29cf2bf3');
--> statement-breakpoint
-- Tags and folders created before colours existed: spread them over the colours.
UPDATE `Recipe_Tag` SET `ColorId` = CASE (`rowid` % 7)
	WHEN 0 THEN 'bbddd60a-fc19-4ea0-9f78-b84d34b2fd6b'
	WHEN 1 THEN '6ae202d8-55a3-459e-917b-b59f079a548d'
	WHEN 2 THEN 'd2d4d3ae-6ced-4e5b-a529-a540bf44208a'
	WHEN 3 THEN '5751a3b9-acfc-4112-97a1-918648b53c2f'
	WHEN 4 THEN 'e915ae18-2faa-4fed-a2fa-6d44cfa03545'
	WHEN 5 THEN 'd110a215-674c-4494-a305-641f1e4135cc'
	ELSE '9b7bd558-f351-45cd-97b3-b045c2b01573'
END
WHERE `ColorId` IS NULL;
--> statement-breakpoint
UPDATE `Recipe_Folder` SET `ColorId` = CASE (`rowid` % 7)
	WHEN 0 THEN 'bbddd60a-fc19-4ea0-9f78-b84d34b2fd6b'
	WHEN 1 THEN '6ae202d8-55a3-459e-917b-b59f079a548d'
	WHEN 2 THEN 'd2d4d3ae-6ced-4e5b-a529-a540bf44208a'
	WHEN 3 THEN '5751a3b9-acfc-4112-97a1-918648b53c2f'
	WHEN 4 THEN 'e915ae18-2faa-4fed-a2fa-6d44cfa03545'
	WHEN 5 THEN 'd110a215-674c-4494-a305-641f1e4135cc'
	ELSE '9b7bd558-f351-45cd-97b3-b045c2b01573'
END
WHERE `ColorId` IS NULL;
