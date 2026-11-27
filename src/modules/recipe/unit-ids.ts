// Fixed Ids of the seeded Recipe_UnitKind and Recipe_Unit rows. They must match
// the seed migration (drizzle/*_seed_recipe_units.sql) and never change: recipes
// reference them, and they must be the same on every install and in every backup.
export const UnitKindId = {
  Weight: '93e4ced2-6b33-440f-bd9f-284d35ac1fe6',
  Volume: '9ffe6370-05ea-4bad-aee1-a535d467da5e',
  Count: 'ae334b62-0d81-4888-b713-925ae1945454',
} as const;

export const UnitId = {
  Gram: '1f411552-46c1-45d5-ae76-5b13147731a9',
  Kilogram: '0816f05f-493a-47d8-86db-81a48987e9ad',
  Ounce: '26f78682-fb5f-400d-8a50-77e25b114266',
  Pound: 'e35b5586-c5b4-4006-a895-e3b5cf4c39ad',
  Milliliter: '7fc2d844-4e9c-4bb9-ae08-198802cceecb',
  Liter: '3cf08043-3b66-4fca-9eb6-b8214a46a79e',
  Teaspoon: '7ff96b79-3d78-4715-8db8-aeeb4968d60e',
  Tablespoon: '548ba0e4-e0e6-4d4c-90a7-52a89f5bfacd',
  Cup: 'f6345c06-9d23-49c1-82cc-dd97b3c37fc8',
  Pinch: '1f8b4de3-39d4-43ab-8610-150623ea8bcc',
  Piece: '4d4ffa47-fed7-48cd-9f1c-048c41eb98da',
} as const;
