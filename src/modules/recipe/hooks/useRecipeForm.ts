import { useCallback } from 'react';
import { emptyRecipeForm } from '../service';
import type { RecipeFormValues } from '../types';
import { recipeService } from './recipeService';
import { useLoaded } from '../../../core/ui/hooks/useLoaded';

/**
 * Starting values for the recipe form: blank for a new recipe, or the saved
 * recipe's values when `id` is given (`data` is null if it no longer exists).
 */
export function useRecipeForm(id?: string) {
  const load = useCallback(
    async (): Promise<RecipeFormValues | null> =>
      id === undefined ? emptyRecipeForm() : recipeService.getRecipeForm(id),
    [id],
  );
  return useLoaded(load);
}
