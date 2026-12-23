import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import { shoppingService } from './shoppingService';

/**
 * Permanently deletes every checked item. Resolves to true when done; on
 * failure a snackbar has said why and it resolves to false.
 */
export function useClearCart() {
  const [clearing, setClearing] = useState(false);
  const { showError } = useSnackbar();

  const clear = useCallback(async (): Promise<boolean> => {
    setClearing(true);
    try {
      await shoppingService.clearCart();
      return true;
    } catch (e) {
      showError(`Could not clear the cart. ${e instanceof Error ? e.message : String(e)}`);
      return false;
    } finally {
      setClearing(false);
    }
  }, [showError]);

  return { clear, clearing };
}
