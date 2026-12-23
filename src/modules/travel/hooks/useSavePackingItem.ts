import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { NameErrors, SaveResult, PackingItemFormValues } from '../types';
import { travelService } from './travelService';

export type SavePackingItemOutcome = SaveResult<NameErrors> | { status: 'failed' };

/**
 * Adds (no `id`) or updates a packing item. Resolves to `saved`, `invalid` (inline
 * field errors to show) or `failed` (a snackbar has said why).
 */
export function useSavePackingItem() {
  const [saving, setSaving] = useState(false);
  const { showError } = useSnackbar();

  const save = useCallback(
    async (tripId: string, form: PackingItemFormValues, id?: string): Promise<SavePackingItemOutcome> => {
      setSaving(true);
      try {
        return await travelService.savePackingItem(tripId, form, id);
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
