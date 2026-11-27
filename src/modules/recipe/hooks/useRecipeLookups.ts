import { recipeService } from './recipeService';
import { useLoaded } from './useLoaded';

const loadLookups = async () => {
  const [ingredients, units, unitKinds] = await Promise.all([
    recipeService.listIngredients(),
    recipeService.listUnits(),
    recipeService.listUnitKinds(),
  ]);
  return { ingredients, units, unitKinds };
};

/** The ingredient catalog, units and unit kinds, for the form's pickers. */
export function useRecipeLookups() {
  return useLoaded(loadLookups);
}
