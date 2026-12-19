import { useCallback } from 'react';
import { useLoaded } from '../../../core/ui/hooks/useLoaded';
import { subscriptionFormValues } from '../service';
import { subscriptionService, today } from './subscriptionService';

/**
 * Starting values for the subscription form and the categories to pick from.
 * Without an Id it is a blank subscription. `data` is null if it does not exist.
 */
export function useSubscriptionForm(id?: string) {
  const load = useCallback(async () => {
    const [subscription, categories] = await Promise.all([
      id === undefined ? Promise.resolve(null) : subscriptionService.getSubscription(id),
      subscriptionService.listCategories(),
    ]);
    if (id !== undefined && !subscription) return null;
    const day = today();
    return { today: day, values: subscriptionFormValues(subscription, day), categories };
  }, [id]);
  return useLoaded(load);
}
