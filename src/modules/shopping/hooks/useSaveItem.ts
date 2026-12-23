import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { SaveItemResult, ShoppingItemFormValues } from '../types';
import { shoppingService } from './shoppingService';

export type SaveOutcome = SaveItemResult | { status: 'failed' };

/**
 * Adds (no `id`) or updates an item. Resolves to `saved`, `invalid` (inline
 * field errors to show) or `failed` (a snackbar has said why).
 */
export function useSaveItem() {
  const [saving, setSaving] = useState(false);
  const { showError } = useSnackbar();

  const save = useCallback(
    async (form: ShoppingItemFormValues, id?: string): Promise<SaveOutcome> => {
      setSaving(true);
      try {
        return await shoppingService.saveItem(form, id);
      } catch (e) {
        showError(`Could not save the item. ${e instanceof Error ? e.message : String(e)}`, { persist: true });
        return { status: 'failed' };
      } finally {
        setSaving(false);
      }
    },
    [showError],
  );

  return { save, saving };
}
