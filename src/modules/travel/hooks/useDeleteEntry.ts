import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { ListKind } from '../types';
import { travelService } from './travelService';

/**
 * Permanently deletes a packing item or to-do. Resolves to true when it is gone;
 * on failure a snackbar has said why and it resolves to false.
 */
export function useDeleteEntry() {
  const [deleting, setDeleting] = useState(false);
  const { showError } = useSnackbar();

  const remove = useCallback(
    async (kind: ListKind, id: string): Promise<boolean> => {
      setDeleting(true);
      try {
        await (kind === 'packing' ? travelService.deletePackingItem(id) : travelService.deleteTodo(id));
        return true;
      } catch (e) {
        showError(`Could not delete it. ${e instanceof Error ? e.message : String(e)}`);
        return false;
      } finally {
        setDeleting(false);
      }
    },
    [showError],
  );

  return { remove, deleting };
}
