import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import { subscriptionService } from './subscriptionService';

/**
 * Permanently deletes a subscription. Resolves to true when it is gone; on
 * failure a snackbar has already said why and it resolves to false.
 */
export function useDeleteSubscription() {
  const [deleting, setDeleting] = useState(false);
  const { showError, showSuccess } = useSnackbar();

  const remove = useCallback(
    async (id: string, name: string): Promise<boolean> => {
      setDeleting(true);
      try {
        await subscriptionService.deleteSubscription(id);
        showSuccess(`${name} deleted`);
        return true;
      } catch (e) {
        showError(`Could not delete the subscription. ${e instanceof Error ? e.message : String(e)}`);
        return false;
      } finally {
        setDeleting(false);
      }
    },
    [showError, showSuccess],
  );

  return { remove, deleting };
}
