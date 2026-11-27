import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { RecipeFormValues, SaveRecipeResult } from '../types';
import { recipeService } from './recipeService';

export type SaveOutcome = SaveRecipeResult | { status: 'failed' };

/**
 * Saves the form. Resolves to `saved` (with the recipe Id), `invalid` (with
 * inline field errors to show next to the fields) or `failed` (a snackbar has
 * already told the user why).
 */
export function useSaveRecipe() {
  const [saving, setSaving] = useState(false);
  const { showError, showSuccess } = useSnackbar();

  const save = useCallback(
    async (form: RecipeFormValues, id?: string): Promise<SaveOutcome> => {
      setSaving(true);
      try {
        const result = await recipeService.saveRecipe(form, id);
        if (result.status === 'saved') showSuccess('Recipe saved');
        return result;
      } catch (e) {
        showError(`Could not save the recipe. ${e instanceof Error ? e.message : String(e)}`);
        return { status: 'failed' };
      } finally {
        setSaving(false);
      }
    },
    [showError, showSuccess],
  );

  return { save, saving };
}
