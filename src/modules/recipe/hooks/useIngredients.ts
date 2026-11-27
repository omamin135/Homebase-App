import { recipeService } from './recipeService';
import { useLoaded } from './useLoaded';

/** The ingredient catalog, alphabetical. */
export function useIngredients() {
  return useLoaded(recipeService.listIngredients);
}
