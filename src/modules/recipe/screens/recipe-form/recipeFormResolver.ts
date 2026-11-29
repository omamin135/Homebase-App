import type { FieldErrors, Resolver } from 'react-hook-form';
import { buildRecipeInput } from '../../service';
import type { RecipeFormValues } from '../../types';

type RowErrors = { ingredientName?: { type: string; message: string }; quantity?: { type: string; message: string } };

// Runs the service's validation inside react-hook-form, so errors show inline
// next to their fields and clear as soon as the user fixes them.
export const recipeFormResolver: Resolver<RecipeFormValues> = async (values) => {
  const built = buildRecipeInput(values);
  if (built.ok) return { values, errors: {} };

  const { name, servings, ingredients } = built.errors;
  const errors: FieldErrors<RecipeFormValues> = {};
  if (name) errors.name = { type: 'validate', message: name };
  if (servings) errors.servings = { type: 'validate', message: servings };

  const rows = ingredients.map((row): RowErrors | undefined => {
    const r: RowErrors = {};
    if (row.ingredientName) r.ingredientName = { type: 'validate', message: row.ingredientName };
    if (row.quantity) r.quantity = { type: 'validate', message: row.quantity };
    return r.ingredientName || r.quantity ? r : undefined;
  });
  if (rows.some((r) => r !== undefined)) {
    errors.ingredients = rows as unknown as FieldErrors<RecipeFormValues>['ingredients'];
  }

  return { values: {}, errors };
};
