import { recipeService } from './recipeService';
import { useLoaded } from './useLoaded';

/** All recipes, newest first. */
export function useRecipes() {
  return useLoaded(recipeService.listRecipes);
}
