// Plain TypeScript: no React, Expo or database imports.
import { formatQuantity, parseQuantity } from './quantity';
import type { RecipeRepository } from './repository';
import type {
  Ingredient,
  Recipe,
  RecipeFormErrors,
  RecipeFormValues,
  RecipeInput,
  RecipeIngredientInput,
  SaveRecipeResult,
} from './types';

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
 */
export function buildRecipeInput(form: RecipeFormValues): BuildRecipeInputResult {
  const errors: RecipeFormErrors = { ingredients: [] };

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

  const ingredients: RecipeIngredientInput[] = [];
  for (const row of form.ingredients) {
    const rowErrors: RecipeFormErrors['ingredients'][number] = {};
    errors.ingredients.push(rowErrors);

    const ingredientName = tidy(row.ingredientName);
    const note = tidy(row.note);
    const quantityText = row.quantity.trim();
    if (!ingredientName && !quantityText && !note) continue;

    if (!ingredientName) rowErrors.ingredientName = 'Enter an ingredient';
    const quantity = parseQuantity(quantityText);
    if (!quantity.ok) rowErrors.quantity = 'Enter an amount like 2, 1.5 or 1 1/2';

    if (ingredientName && quantity.ok) {
      ingredients.push({ ingredientName, unitId: row.unitId, quantity: quantity.value, note });
    }
  }

  const hasErrors =
    !!errors.name ||
    !!errors.servings ||
    errors.ingredients.some((e) => !!e.ingredientName || !!e.quantity);
  if (hasErrors) return { ok: false, errors };

  return {
    ok: true,
    input: {
      name,
      description: form.description.trim(),
      servings,
      ingredients,
      steps: form.steps.map((s) => s.text.trim()).filter((s) => s !== ''),
    },
  };
}

/** A blank form for a new recipe: one empty ingredient row and one empty step. */
export function emptyRecipeForm(): RecipeFormValues {
  return {
    name: '',
    description: '',
    servings: '',
    ingredients: [{ ingredientName: '', unitId: null, quantity: '', note: '' }],
    steps: [{ text: '' }],
  };
}

/** Fills the form from a saved recipe, for editing. Quantities are shown as fractions. */
export function recipeToFormValues(recipe: Recipe): RecipeFormValues {
  return {
    name: recipe.name,
    description: recipe.description,
    servings: recipe.servings === null ? '' : String(recipe.servings),
    ingredients: recipe.ingredients.map((line) => ({
      ingredientName: line.ingredient.name,
      unitId: line.unit?.id ?? null,
      quantity: formatQuantity(line.quantity),
      note: line.note,
    })),
    steps: recipe.steps.map((s) => ({ text: s.text })),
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

export function createRecipeService(repo: RecipeRepository) {
  return {
    listRecipes: () => repo.listRecipes(),
    getRecipe: (id: string) => repo.getRecipe(id),
    listIngredients: () => repo.listIngredients(),
    listUnits: () => repo.listUnits(),
    listUnitKinds: () => repo.listUnitKinds(),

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
  };
}
