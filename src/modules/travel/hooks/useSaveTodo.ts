import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { NameErrors, SaveResult, TodoFormValues } from '../types';
import { travelService } from './travelService';

export type SaveTodoOutcome = SaveResult<NameErrors> | { status: 'failed' };

/**
 * Adds (no `id`) or updates a to-do. Resolves to `saved`, `invalid` (inline
 * field errors to show) or `failed` (a snackbar has said why).
 */
export function useSaveTodo() {
  const [saving, setSaving] = useState(false);
  const { showError } = useSnackbar();

  const save = useCallback(
    async (tripId: string, form: TodoFormValues, id?: string): Promise<SaveTodoOutcome> => {
      setSaving(true);
      try {
        return await travelService.saveTodo(tripId, form, id);
      } catch (e) {
        showError(`Could not save the to-do. ${e instanceof Error ? e.message : String(e)}`, { persist: true });
        return { status: 'failed' };
      } finally {
        setSaving(false);
      }
    },
    [showError],
  );

  return { save, saving };
}
