// Plain domain types for the Recipe module. No framework or database imports.

// Seeded: Weight, Volume, Count. Units of one kind can be converted to each other.
export type UnitKind = {
  id: string;
  name: string;
};

export type Unit = {
  id: string;
  name: string;
  abbreviation: string;
  unitKindId: string;
};

export type Ingredient = {
  id: string;
  name: string;
  /** Unit to pre-fill when the ingredient is picked; null if none yet. */
  defaultUnitId: string | null;
};

export type RecipeSummary = {
  id: string;
  name: string;
  description: string;
  servings: number | null;
};

export type RecipeIngredientLine = {
  id: string;
  ingredient: Ingredient;
  /** Null for lines like "salt, to taste" or "2 eggs". */
  unit: Unit | null;
  /** Null when there is no amount ("to taste"). */
  quantity: number | null;
  /** Prep text, e.g. "finely chopped". */
  note: string;
};

export type RecipeStep = {
  id: string;
  text: string;
};

export type Recipe = RecipeSummary & {
  /** No stored order: the UI decides how to sort them. */
  ingredients: RecipeIngredientLine[];
  /** In display order. */
  steps: RecipeStep[];
};

// What the recipe form submits. Ingredients are referenced by name: any name
// not yet in the catalog is created when the recipe is saved.
export type RecipeIngredientInput = {
  ingredientName: string;
  unitId: string | null;
  quantity: number | null;
  note: string;
};

export type RecipeInput = {
  name: string;
  description: string;
  servings: number | null;
  ingredients: RecipeIngredientInput[];
  /** Step text in display order. */
  steps: string[];
};
