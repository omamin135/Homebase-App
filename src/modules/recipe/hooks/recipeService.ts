import { sqliteRecipeRepository } from '../repository';
import { createRecipeService } from '../service';

// The one service instance the recipe hooks share, wired to the SQLite repository.
export const recipeService = createRecipeService(sqliteRecipeRepository);
