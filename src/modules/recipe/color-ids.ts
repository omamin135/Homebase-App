// Fixed Ids of the seeded Recipe_Color rows. They must match the seed migration
// (drizzle/*_seed_recipe_colors.sql) and never change: tags and folders reference
// them, and they must be the same on every install and in every backup.
// Listed in the order new tags and folders take them, so neighbours stay distinct.
export const ColorId = {
  Blue: 'bbddd60a-fc19-4ea0-9f78-b84d34b2fd6b',
  Terracotta: '6ae202d8-55a3-459e-917b-b59f079a548d',
  Teal: 'd2d4d3ae-6ced-4e5b-a529-a540bf44208a',
  Amber: '5751a3b9-acfc-4112-97a1-918648b53c2f',
  Lavender: 'e915ae18-2faa-4fed-a2fa-6d44cfa03545',
  Rose: 'd110a215-674c-4494-a305-641f1e4135cc',
  Sage: '9b7bd558-f351-45cd-97b3-b045c2b01573',
} as const;
