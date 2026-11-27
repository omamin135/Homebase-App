import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { AddIngredientResult } from '../types';
import { recipeService } from './recipeService';

export type AddIngredientOutcome = AddIngredientResult | { status: 'failed' };

/**
 * Adds an ingredient to the catalog. Resolves to `saved`, `invalid` (with an
 * inline error for the name field) or `failed` (a snackbar has already said why).
 */
export function useAddIngredient() {
  const [saving, setSaving] = useState(false);
  const { showError, showSuccess } = useSnackbar();

  const add = useCallback(
    async (name: string, defaultUnitId: string | null): Promise<AddIngredientOutcome> => {
      setSaving(true);
      try {
        const result = await recipeService.addIngredient(name, defaultUnitId);
        if (result.status === 'saved') showSuccess(`${result.ingredient.name} added`);
        return result;
      } catch (e) {
        showError(`Could not add the ingredient. ${e instanceof Error ? e.message : String(e)}`);
        return { status: 'failed' };
      } finally {
        setSaving(false);
      }
    },
    [showError, showSuccess],
  );

  return { add, saving };
}
