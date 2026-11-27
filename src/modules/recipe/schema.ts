import { index, integer, real, text } from 'drizzle-orm/sqlite-core';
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
  },
  (t) => [index('Recipe_Step_RecipeId_idx').on(t.recipeId)],
);
