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

/** Seeded (Recipe_Color): a colour a tag or folder can have. The UI maps Ids to shades. */
export type Color = {
  id: string;
  name: string;
};

export type Tag = {
  id: string;
  name: string;
  /** Picked automatically when the tag is created. */
  colorId: string;
};

export type RecipeSummary = {
  id: string;
  name: string;
  description: string;
  servings: number | null;
  /** Alphabetical. */
  tags: Tag[];
};

/** A saved tag filter: shows the recipes that have all of its tags. */
export type Folder = {
  id: string;
  name: string;
  colorId: string;
  /** At least one. */
  tagIds: string[];
};

export type FolderInput = {
  name: string;
  colorId: string;
  tagIds: string[];
};

export type FolderFormErrors = {
  name?: string;
  color?: string;
  tags?: string;
};

export type SaveFolderResult =
  | { status: 'saved'; id: string }
  | { status: 'invalid'; errors: FolderFormErrors };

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

// Raw values of the recipe form: everything the user types stays a string until
// the service validates it and builds a RecipeInput.
export type RecipeIngredientFormValues = {
  ingredientName: string;
  unitId: string | null;
  /** As typed: "2", "1.5", "1 1/2", "½". Empty means no amount. */
  quantity: string;
  note: string;
};

export type RecipeFormValues = {
  name: string;
  description: string;
  servings: string;
  ingredients: RecipeIngredientFormValues[];
  /** Objects rather than strings so react-hook-form's useFieldArray can track them. */
  steps: { text: string }[];
  /** Selected tag names. A name not in the tag table yet is created on save. */
  tags: string[];
};

// Inline field errors. `ingredients` has one entry per form row, same order
// (an empty object when that row is fine).
export type RecipeFormErrors = {
  name?: string;
  servings?: string;
  ingredients: { ingredientName?: string; quantity?: string }[];
};

export type AddIngredientResult =
  | { status: 'saved'; ingredient: Ingredient }
  | { status: 'invalid'; error: string };

export type SaveRecipeResult =
  | { status: 'saved'; id: string }
  | { status: 'invalid'; errors: RecipeFormErrors };

// What the repository saves. Ingredients are referenced by name: any name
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
  /** Tag names (trimmed, no duplicates). Names not in the tag table are created. */
  tags: string[];
};
