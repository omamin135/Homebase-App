import { index, integer, real, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { baseTable } from '../../core/db/base-columns';

export const recipeRecipe = baseTable('Recipe_Recipe', {
  name: text('Name').notNull(),
  description: text('Description').notNull().default(''),
  servings: integer('Servings'),
});

// Seeded reference table (see the seed migration): Weight, Volume, Count. Rows have fixed Ids.
export const recipeUnitKind = baseTable('Recipe_UnitKind', {
  name: text('Name').notNull(),
});

// Seeded reference table (see the seed migration). Rows have fixed Ids.
export const recipeUnit = baseTable('Recipe_Unit', {
  name: text('Name').notNull(),
  abbreviation: text('Abbreviation').notNull(),
  unitKindId: text('UnitKindId')
    .notNull()
    .references(() => recipeUnitKind.id),
});

// Catalog of ingredients (salt, onion, ...), filled as recipes are saved.
export const recipeIngredient = baseTable('Recipe_Ingredient', {
  name: text('Name').notNull(),
  // Suggested unit when the ingredient is picked. Recipe lines keep their own unit.
  defaultUnitId: text('DefaultUnitId').references(() => recipeUnit.id),
});

// One ingredient line of a recipe. Quantity and unit are optional ("to taste").
export const recipeRecipeIngredient = baseTable(
  'Recipe_RecipeIngredient',
  {
    recipeId: text('RecipeId')
      .notNull()
      .references(() => recipeRecipe.id, { onDelete: 'cascade' }),
    ingredientId: text('IngredientId')
      .notNull()
      .references(() => recipeIngredient.id),
    unitId: text('UnitId').references(() => recipeUnit.id),
    quantity: real('Quantity'),
    note: text('Note').notNull().default(''),
    // Null when the recipe has no components. Added later, so it is nullable (SQLite).
    componentId: text('ComponentId').references(() => recipeComponent.id, { onDelete: 'cascade' }),
  },
  (t) => [index('Recipe_RecipeIngredient_RecipeId_idx').on(t.recipeId)],
);

export const recipeStep = baseTable(
  'Recipe_Step',
  {
    recipeId: text('RecipeId')
      .notNull()
      .references(() => recipeRecipe.id, { onDelete: 'cascade' }),
    sortOrder: integer('SortOrder').notNull(),
    text: text('Text').notNull(),
    // Null when the recipe has no components. SortOrder counts within a component.
    componentId: text('ComponentId').references(() => recipeComponent.id, { onDelete: 'cascade' }),
  },
  (t) => [index('Recipe_Step_RecipeId_idx').on(t.recipeId)],
);

// Tags for grouping recipes (Dinner, Quick, ...). Starter tags are seeded; the
// user can add more. Saving a recipe creates any tag name not in the table yet.
export const recipeTag = baseTable('Recipe_Tag', {
  name: text('Name').notNull(),
  // Added after the table was created, and SQLite can only add a referencing
  // column as nullable. The app always sets it; null is shown as the first colour.
  colorId: text('ColorId').references(() => recipeColor.id),
});

// Which tags a recipe has. Deleting a recipe or a tag removes its links.
export const recipeRecipeTag = baseTable(
  'Recipe_RecipeTag',
  {
    recipeId: text('RecipeId')
      .notNull()
      .references(() => recipeRecipe.id, { onDelete: 'cascade' }),
    tagId: text('TagId')
      .notNull()
      .references(() => recipeTag.id, { onDelete: 'cascade' }),
  },
  (t) => [
    uniqueIndex('Recipe_RecipeTag_RecipeId_TagId_idx').on(t.recipeId, t.tagId),
    index('Recipe_RecipeTag_TagId_idx').on(t.tagId),
  ],
);

// A saved tag filter: the folder shows recipes that have all of its tags.
export const recipeFolder = baseTable('Recipe_Folder', {
  name: text('Name').notNull(),
  // Nullable for the same reason as Recipe_Tag.ColorId; the app always sets it.
  colorId: text('ColorId').references(() => recipeColor.id),
});

// Which tags a folder filters on. Deleting a folder or a tag removes its links.
export const recipeFolderTag = baseTable(
  'Recipe_FolderTag',
  {
    folderId: text('FolderId')
      .notNull()
      .references(() => recipeFolder.id, { onDelete: 'cascade' }),
    tagId: text('TagId')
      .notNull()
      .references(() => recipeTag.id, { onDelete: 'cascade' }),
  },
  (t) => [
    uniqueIndex('Recipe_FolderTag_FolderId_TagId_idx').on(t.folderId, t.tagId),
    index('Recipe_FolderTag_TagId_idx').on(t.tagId),
  ],
);

// Seeded reference table (see the seed migration): the colours a tag or folder can
// have. Rows have fixed Ids (color-ids.ts); the actual shades are theme tokens.
export const recipeColor = baseTable('Recipe_Color', {
  name: text('Name').notNull(),
});

// A named part of a recipe ("Chicken", "Sauce") with its own ingredient lines and
// steps. A recipe has either no components (its lines and steps have no ComponentId)
// or two or more, and then every line and step belongs to one.
export const recipeComponent = baseTable(
  'Recipe_Component',
  {
    recipeId: text('RecipeId')
      .notNull()
      .references(() => recipeRecipe.id, { onDelete: 'cascade' }),
    name: text('Name').notNull(),
    sortOrder: integer('SortOrder').notNull(),
  },
  (t) => [index('Recipe_Component_RecipeId_idx').on(t.recipeId)],
);
