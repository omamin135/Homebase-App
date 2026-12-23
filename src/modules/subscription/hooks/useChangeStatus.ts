import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { Day } from '../../../core/days';
import { subscriptionService } from './subscriptionService';

/**
 * Pauses, cancels or resumes a subscription. Each resolves to true when it
 * worked; on failure a snackbar has said why. The new status shows on screen,
 * so success needs no message.
 */
export function useChangeStatus() {
  const [changing, setChanging] = useState(false);
  const { showError } = useSnackbar();

  const run = useCallback(
    async (action: () => Promise<void>): Promise<boolean> => {
      setChanging(true);
      try {
        await action();
        return true;
      } catch (e) {
        showError(`Could not update the subscription. ${e instanceof Error ? e.message : String(e)}`);
        return false;
      } finally {
        setChanging(false);
      }
    },
    [showError],
  );

  const pause = useCallback((id: string) => run(() => subscriptionService.pause(id)), [run]);
  const cancel = useCallback((id: string) => run(() => subscriptionService.cancel(id)), [run]);
  const resume = useCallback((id: string, billingDate: Day) => run(() => subscriptionService.resume(id, billingDate)), [run]);

  return { pause, cancel, resume, changing };
}
