import { useCallback } from 'react';
import { recipeService } from './recipeService';
import { useLoaded } from '../../../core/ui/hooks/useLoaded';

/** One recipe with its ingredient lines and steps. `data` is null if it does not exist. */
export function useRecipe(id: string) {
  const load = useCallback(() => recipeService.getRecipe(id), [id]);
  return useLoaded(load);
}
