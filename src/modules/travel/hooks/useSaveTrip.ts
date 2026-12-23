import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { TripFormErrors, SaveResult, TripFormValues } from '../types';
import { travelService } from './travelService';

export type SaveTripOutcome = SaveResult<TripFormErrors> | { status: 'failed' };

/**
 * Adds (no `id`) or updates a trip. Resolves to `saved`, `invalid` (inline
 * field errors to show) or `failed` (a snackbar has said why).
 */
export function useSaveTrip() {
  const [saving, setSaving] = useState(false);
  const { showError } = useSnackbar();

  const save = useCallback(
    async (form: TripFormValues, id?: string): Promise<SaveTripOutcome> => {
      setSaving(true);
      try {
        return await travelService.saveTrip(form, id);
      } catch (e) {
        showError(`Could not save the trip. ${e instanceof Error ? e.message : String(e)}`, { persist: true });
        return { status: 'failed' };
      } finally {
        setSaving(false);
      }
    },
    [showError],
  );

  return { save, saving };
}
