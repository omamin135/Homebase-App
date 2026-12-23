import { useCallback } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import { shoppingService } from './shoppingService';

/**
 * Ticks an item off (into the cart) or back on. Resolves to true when saved; on
 * failure a snackbar has said why and it resolves to false.
 */
export function useCheckItem() {
  const { showError } = useSnackbar();

  const setChecked = useCallback(
    async (id: string, isChecked: boolean): Promise<boolean> => {
      try {
        await shoppingService.setChecked(id, isChecked);
        return true;
      } catch (e) {
        showError(`Could not update the item. ${e instanceof Error ? e.message : String(e)}`);
        return false;
      }
    },
    [showError],
  );

  return { setChecked };
}
