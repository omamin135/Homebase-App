import { recipeService } from './recipeService';
import { useLoaded } from './useLoaded';

const loadLibrary = async () => {
  const [recipes, tags, folders] = await Promise.all([
    recipeService.listRecipes(),
    recipeService.listTags(),
    recipeService.listFolders(),
  ]);
  return { recipes, tags, folders };
};

/** All recipes (newest first, with tags), tags and folders: for the recipe list and folder screens. */
export function useRecipeLibrary() {
  return useLoaded(loadLibrary);
}
