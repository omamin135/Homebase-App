import { useCallback } from 'react';
import { useLoaded } from '../../../core/ui/hooks/useLoaded';
import { toRow } from '../service';
import { subscriptionService, today } from './subscriptionService';

/**
 * One subscription with its next charge worked out for today, plus the
 * categories in creation order (which decides their colours). `data.row` is
 * null if it does not exist.
 */
export function useSubscription(id: string) {
  const load = useCallback(async () => {
    const day = today();
    const [subscription, categories] = await Promise.all([
      subscriptionService.getSubscription(id),
      subscriptionService.listCategories(),
    ]);
    return { today: day, row: subscription ? toRow(subscription, day) : null, categories };
  }, [id]);
  return useLoaded(load);
}
