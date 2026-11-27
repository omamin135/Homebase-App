import type {
  Ingredient,
  Recipe,
  RecipeInput,
  RecipeSummary,
  Unit,
  UnitKind,
} from './types';

// The swap point: services and hooks depend on this interface, never on SQLite.
// The SQLite implementation is added in this file; an HTTP one could replace it.
export interface RecipeRepository {
  /** All recipes, newest first. */
  listRecipes(): Promise<RecipeSummary[]>;

  /** One recipe with its ingredient lines and steps (in step order), or null. */
  getRecipe(id: string): Promise<Recipe | null>;

  /**
   * Creates (no `id`) or replaces (`id`) a recipe with all its ingredient lines
   * and steps, in one transaction. Ingredient names not yet in the catalog are
   * created in the same transaction (matched by trimmed, case-insensitive name),
   * with `DefaultUnitId` set to the unit of the line that created them (null if
   * that line has no unit). An existing ingredient's default is never changed.
   * Returns the recipe Id.
   */
  saveRecipe(input: RecipeInput, id?: string): Promise<string>;

  /** The ingredient catalog, alphabetical. For the ingredient picker. */
  listIngredients(): Promise<Ingredient[]>;

  /** The seeded units, unordered (the UI decides how to sort them). For the unit picker. */
  listUnits(): Promise<Unit[]>;

  /** The seeded unit kinds (Weight, Volume, Count), e.g. to group the unit picker. */
  listUnitKinds(): Promise<UnitKind[]>;
}
