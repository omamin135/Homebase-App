import type { FieldErrors, Resolver } from 'react-hook-form';
import { buildRecipeInput } from '../../service';
import type { RecipeFormValues } from '../../types';

type FieldError = { type: string; message: string };
type RowErrors = { ingredientName?: FieldError; quantity?: FieldError };
type ComponentErrors = { name?: FieldError; ingredients?: (RowErrors | undefined)[] };

const fieldError = (message: string): FieldError => ({ type: 'validate', message });

// Runs the service's validation inside react-hook-form, so errors show inline
// next to their fields and clear as soon as the user fixes them.
export const recipeFormResolver: Resolver<RecipeFormValues> = async (values) => {
  const built = buildRecipeInput(values);
  if (built.ok) return { values, errors: {} };

  const { name, servings, components } = built.errors;
  const errors: FieldErrors<RecipeFormValues> = {};
  if (name) errors.name = fieldError(name);
  if (servings) errors.servings = fieldError(servings);

  const componentErrors = components.map((component): ComponentErrors | undefined => {
    const rows = component.ingredients.map((row): RowErrors | undefined => {
      const r: RowErrors = {};
      if (row.ingredientName) r.ingredientName = fieldError(row.ingredientName);
      if (row.quantity) r.quantity = fieldError(row.quantity);
      return r.ingredientName || r.quantity ? r : undefined;
    });
    const c: ComponentErrors = {};
    if (component.name) c.name = fieldError(component.name);
    if (rows.some((r) => r !== undefined)) c.ingredients = rows;
    return c.name || c.ingredients ? c : undefined;
  });
  if (componentErrors.some((c) => c !== undefined)) {
    errors.components = componentErrors as unknown as FieldErrors<RecipeFormValues>['components'];
  }

  return { values: {}, errors };
};
