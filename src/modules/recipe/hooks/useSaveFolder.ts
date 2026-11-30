import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { SaveFolderResult } from '../types';
import { recipeService } from './recipeService';

export type SaveFolderOutcome = SaveFolderResult | { status: 'failed' };

/**
 * Creates (no `id`) or updates a folder. Resolves to `saved`, `invalid` (with
 * inline errors) or `failed` (a snackbar has already said why).
 */
export function useSaveFolder() {
  const [saving, setSaving] = useState(false);
  const { showError } = useSnackbar();

  const save = useCallback(
    async (name: string, colorId: string | null, tagIds: string[], id?: string): Promise<SaveFolderOutcome> => {
      setSaving(true);
      try {
        return await recipeService.saveFolder(name, colorId, tagIds, id);
      } catch (e) {
        showError(`Could not save the folder. ${e instanceof Error ? e.message : String(e)}`);
        return { status: 'failed' };
      } finally {
        setSaving(false);
      }
    },
    [showError],
  );

  return { save, saving };
}
