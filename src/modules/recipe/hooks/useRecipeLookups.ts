import { recipeService } from './recipeService';
import { useLoaded } from '../../../core/ui/hooks/useLoaded';

const loadLookups = async () => {
  const [ingredients, units, unitKinds, tags] = await Promise.all([
    recipeService.listIngredients(),
    recipeService.listUnits(),
    recipeService.listUnitKinds(),
    recipeService.listTags(),
  ]);
  return { ingredients, units, unitKinds, tags };
};

/** The ingredient catalog, units, unit kinds and tags, for the form's pickers. */
export function useRecipeLookups() {
  return useLoaded(loadLookups);
}
