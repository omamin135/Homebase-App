import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import { shoppingService } from './shoppingService';

/**
 * Permanently deletes an item. Resolves to true when it is gone; on failure a
 * snackbar has said why and it resolves to false.
 */
export function useDeleteItem() {
  const [deleting, setDeleting] = useState(false);
  const { showError } = useSnackbar();

  const remove = useCallback(
    async (id: string): Promise<boolean> => {
      setDeleting(true);
      try {
        await shoppingService.deleteItem(id);
        return true;
      } catch (e) {
        showError(`Could not delete the item. ${e instanceof Error ? e.message : String(e)}`);
        return false;
      } finally {
        setDeleting(false);
      }
    },
    [showError],
  );

  return { remove, deleting };
}
