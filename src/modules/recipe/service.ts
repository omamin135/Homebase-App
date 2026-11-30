// Plain TypeScript: no React, Expo or database imports.
import { formatQuantity, parseQuantity } from './quantity';
import type { RecipeRepository } from './repository';
import type {
  AddIngredientResult,
  Folder,
  FolderFormErrors,
  FolderInput,
  Ingredient,
  Recipe,
  RecipeComponentFormErrors,
  RecipeComponentFormValues,
  RecipeComponentInput,
  RecipeFormErrors,
  RecipeFormValues,
  RecipeInput,
  RecipeIngredientInput,
  RecipeSummary,
  SaveFolderResult,
  SaveRecipeResult,
  Unit,
  UnitKind,
} from './types';
import { UnitId, UnitKindId } from './unit-ids';

// Trims and collapses inner whitespace, so "  olive   oil " is "olive oil".
const tidy = (text: string) => text.trim().replace(/\s+/g, ' ');

export type BuildRecipeInputResult =
  | { ok: true; input: RecipeInput }
  | { ok: false; errors: RecipeFormErrors };

/**
 * Validates the raw form and turns it into what the repository saves.
 * - Name is required. Servings is empty or a whole number of 1 or more.
 * - A row with no name, quantity or note is a leftover blank row and is dropped.
 * - A row with a quantity or note but no name, or an unreadable quantity, is an error.
 * - Blank steps are dropped.
 * - Components: a component with no name, ingredients or steps is dropped. If two
 *   or more are left, each needs a name; if one is left, the recipe is saved
 *   without components and its name is not kept.
 */
export function buildRecipeInput(form: RecipeFormValues): BuildRecipeInputResult {
  const errors: RecipeFormErrors = { components: [] };

  const name = tidy(form.name);
  if (!name) errors.name = 'Enter a recipe name';

  let servings: number | null = null;
  const servingsText = form.servings.trim();
  if (servingsText) {
    if (/^\d+$/.test(servingsText) && Number(servingsText) >= 1) {
      servings = Number(servingsText);
    } else {
      errors.servings = 'Enter a whole number of servings';
    }
  }

  // Each form component, validated; `hasContent` is false for a blank one.
  const built = form.components.map((component) => {
    const componentErrors: RecipeComponentFormErrors = { ingredients: [] };
    errors.components.push(componentErrors);

    const ingredients: RecipeIngredientInput[] = [];
    let hasRows = false;
    for (const row of component.ingredients) {
      const rowErrors: RecipeComponentFormErrors['ingredients'][number] = {};
      componentErrors.ingredients.push(rowErrors);

      const ingredientName = tidy(row.ingredientName);
      const note = tidy(row.note);
      const quantityText = row.quantity.trim();
      if (!ingredientName && !quantityText && !note) continue;
      hasRows = true;

      if (!ingredientName) rowErrors.ingredientName = 'Enter an ingredient';
      const quantity = parseQuantity(quantityText);
      if (!quantity.ok) rowErrors.quantity = 'Enter an amount like 2, 1.5 or 1 1/2';

      if (ingredientName && quantity.ok) {
        ingredients.push({ ingredientName, unitId: row.unitId, quantity: quantity.value, note });
      }
    }

    const componentName = tidy(component.name);
    const steps = component.steps.map((s) => s.text.trim()).filter((s) => s !== '');
    return {
      name: componentName,
      ingredients,
      steps,
      errors: componentErrors,
      hasContent: componentName !== '' || hasRows || steps.length > 0,
    };
  });

  const kept = built.filter((c) => c.hasContent);
  const grouped = kept.length > 1;
  if (grouped) {
    for (const c of kept) if (!c.name) c.errors.name = 'Name this component';
  }

  const hasErrors =
    !!errors.name ||
    !!errors.servings ||
    errors.components.some(
      (c) => !!c.name || c.ingredients.some((e) => !!e.ingredientName || !!e.quantity),
    );
  if (hasErrors) return { ok: false, errors };

  const components: RecipeComponentInput[] = grouped
    ? kept.map((c) => ({ name: c.name, ingredients: c.ingredients, steps: c.steps }))
    : [{ name: null, ingredients: kept[0]?.ingredients ?? [], steps: kept[0]?.steps ?? [] }];

  return {
    ok: true,
    input: {
      name,
      description: form.description.trim(),
      servings,
      components,
      tags: uniqueTagNames(form.tags),
    },
  };
}

/** A blank component for the form: one empty ingredient row and one empty step. */
export function emptyComponentForm(): RecipeComponentFormValues {
  return {
    name: '',
    ingredients: [{ ingredientName: '', unitId: null, quantity: '', note: '' }],
    steps: [{ text: '' }],
  };
}

/** Tidied tag names with blanks and case-insensitive repeats removed (first spelling wins). */
export function uniqueTagNames(names: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of names) {
    const name = tidy(raw);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    result.push(name);
  }
  return result;
}

/** Whether two tag names are the same tag (trimmed, case-insensitive). */
export const sameTagName = (a: string, b: string) => tidy(a).toLowerCase() === tidy(b).toLowerCase();

/** A blank form for a new recipe: no components (one unnamed blank one), no tags. */
export function emptyRecipeForm(): RecipeFormValues {
  return {
    name: '',
    description: '',
    servings: '',
    components: [emptyComponentForm()],
    tags: [],
  };
}

/** Fills the form from a saved recipe, for editing. Quantities are shown as fractions. */
export function recipeToFormValues(recipe: Recipe): RecipeFormValues {
  return {
    name: recipe.name,
    description: recipe.description,
    servings: recipe.servings === null ? '' : String(recipe.servings),
    components: recipe.components.map((component) => ({
      name: component.name,
      ingredients: component.ingredients.map((line) => ({
        ingredientName: line.ingredient.name,
        unitId: line.unit?.id ?? null,
        quantity: formatQuantity(line.quantity),
        note: line.note,
      })),
      steps: component.steps.map((s) => ({ text: s.text })),
    })),
    tags: recipe.tags.map((t) => t.name),
  };
}

/**
 * The catalog ingredient with this name (trimmed, case-insensitive), or
 * undefined. The form uses it to pre-fill the ingredient's default unit.
 */
export function findIngredientByName(
  ingredients: Ingredient[],
  name: string,
): Ingredient | undefined {
  const key = tidy(name).toLowerCase();
  if (!key) return undefined;
  return ingredients.find((i) => tidy(i.name).toLowerCase() === key);
}

export type IngredientMatch = {
  ingredient: Ingredient;
  /** Where the search text starts in the name, for highlighting it. */
  matchStart: number;
  matchLength: number;
};

/**
 * Ingredients whose name contains `query` (trimmed, case-insensitive): names
 * that start with it first, then the rest, each part alphabetical.
 */
export function searchIngredients(ingredients: Ingredient[], query: string): IngredientMatch[] {
  const needle = tidy(query).toLowerCase();
  if (!needle) return [];
  return ingredients
    .map((ingredient) => ({
      ingredient,
      matchStart: ingredient.name.toLowerCase().indexOf(needle),
      matchLength: needle.length,
    }))
    .filter((m) => m.matchStart >= 0)
    .sort(
      (a, b) =>
        Number(a.matchStart !== 0) - Number(b.matchStart !== 0) ||
        a.ingredient.name.localeCompare(b.ingredient.name, undefined, { sensitivity: 'base' }),
    );
}

// The database keeps no order for units or kinds, so it is decided here:
// seeded rows in the order of the Id constants (small to large), anything
// added later after them, alphabetical.
const KIND_ORDER: readonly string[] = Object.values(UnitKindId);
const UNIT_ORDER: readonly string[] = Object.values(UnitId);
const rank = (order: readonly string[], id: string) => {
  const i = order.indexOf(id);
  return i === -1 ? order.length : i;
};

export type UnitGroup = { kind: UnitKind; units: Unit[] };

/** Units grouped by kind for a unit picker. Kinds with no units are left out. */
export function groupUnitsByKind(units: Unit[], unitKinds: UnitKind[]): UnitGroup[] {
  return [...unitKinds]
    .sort((a, b) => rank(KIND_ORDER, a.id) - rank(KIND_ORDER, b.id) || a.name.localeCompare(b.name))
    .map((kind) => ({
      kind,
      units: units
        .filter((u) => u.unitKindId === kind.id)
        .sort((a, b) => rank(UNIT_ORDER, a.id) - rank(UNIT_ORDER, b.id) || a.name.localeCompare(b.name)),
    }))
    .filter((g) => g.units.length > 0);
}

/**
 * Recipes that have every tag in `tagIds` and whose name contains `query`
 * (trimmed, case-insensitive). No tags and an empty query match everything.
 * Keeps the given order.
 */
export function filterRecipes(
  recipes: RecipeSummary[],
  tagIds: readonly string[],
  query = '',
): RecipeSummary[] {
  const needle = tidy(query).toLowerCase();
  return recipes.filter(
    (r) =>
      tagIds.every((id) => r.tags.some((t) => t.id === id)) &&
      (needle === '' || r.name.toLowerCase().includes(needle)),
  );
}

/** The folder whose tags are exactly `tagIds` (any order), if there is one. */
export function findFolderWithTags(folders: Folder[], tagIds: readonly string[]): Folder | undefined {
  if (tagIds.length === 0) return undefined;
  return folders.find(
    (f) => f.tagIds.length === tagIds.length && f.tagIds.every((id) => tagIds.includes(id)),
  );
}

/** "1 recipe" or "3 recipes". */
export const recipeCount = (n: number) => (n === 1 ? '1 recipe' : `${n} recipes`);

export type BuildFolderInputResult =
  | { ok: true; input: FolderInput }
  | { ok: false; errors: FolderFormErrors };

/** A folder needs a name, a colour and at least one tag. */
export function buildFolderInput(
  name: string,
  colorId: string | null,
  tagIds: readonly string[],
): BuildFolderInputResult {
  const errors: FolderFormErrors = {};
  const clean = tidy(name);
  if (!clean) errors.name = 'Enter a name';
  if (!colorId) errors.color = 'Pick a colour';
  const unique = [...new Set(tagIds)];
  if (unique.length === 0) errors.tags = 'Pick at least one tag';
  if (errors.name || errors.color || errors.tags || !colorId) return { ok: false, errors };
  return { ok: true, input: { name: clean, colorId, tagIds: unique } };
}

export function createRecipeService(repo: RecipeRepository) {
  return {
    listRecipes: () => repo.listRecipes(),
    getRecipe: (id: string) => repo.getRecipe(id),
    /** Permanently deletes the recipe, its ingredient lines and steps. */
    deleteRecipe: (id: string) => repo.deleteRecipe(id),
    listIngredients: () => repo.listIngredients(),
    listUnits: () => repo.listUnits(),
    listUnitKinds: () => repo.listUnitKinds(),
    listTags: () => repo.listTags(),
    listColors: () => repo.listColors(),
    listFolders: () => repo.listFolders(),
    /** Deletes the folder only; its recipes and tags stay. */
    deleteFolder: (id: string) => repo.deleteFolder(id),

    /** Validates, then creates (no `id`) or replaces (`id`) the folder. */
    async saveFolder(
      name: string,
      colorId: string | null,
      tagIds: readonly string[],
      id?: string,
    ): Promise<SaveFolderResult> {
      const built = buildFolderInput(name, colorId, tagIds);
      if (!built.ok) return { status: 'invalid', errors: built.errors };
      return { status: 'saved', id: await repo.saveFolder(built.input, id) };
    },

    /** Saved recipe as form values for editing, or null if it no longer exists. */
    async getRecipeForm(id: string): Promise<RecipeFormValues | null> {
      const recipe = await repo.getRecipe(id);
      return recipe && recipeToFormValues(recipe);
    },

    /** Validates the form, then creates (no `id`) or replaces (`id`) the recipe. */
    async saveRecipe(form: RecipeFormValues, id?: string): Promise<SaveRecipeResult> {
      const built = buildRecipeInput(form);
      if (!built.ok) return { status: 'invalid', errors: built.errors };
      return { status: 'saved', id: await repo.saveRecipe(built.input, id) };
    },

    /**
     * Adds an ingredient to the catalog. The name is required; a name already
     * in the catalog is allowed and creates a second ingredient.
     */
    async addIngredient(name: string, defaultUnitId: string | null): Promise<AddIngredientResult> {
      const clean = tidy(name);
      if (!clean) return { status: 'invalid', error: 'Enter a name' };
      return { status: 'saved', ingredient: await repo.createIngredient(clean, defaultUnitId) };
    },
  };
}
