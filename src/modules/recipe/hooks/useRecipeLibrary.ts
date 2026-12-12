import { recipeService } from './recipeService';
import { useLoaded } from '../../../core/ui/hooks/useLoaded';
import { sortColors } from '../colors';

const loadLibrary = async () => {
  const [recipes, tags, folders, colors] = await Promise.all([
    recipeService.listRecipes(),
    recipeService.listTags(),
    recipeService.listFolders(),
    recipeService.listColors(),
  ]);
  return { recipes, tags, folders, colors: sortColors(colors) };
};

/** All recipes (newest first, with tags), tags, folders and colours (picker order): for the recipe list and folder screens. */
export function useRecipeLibrary() {
  return useLoaded(loadLibrary);
}
