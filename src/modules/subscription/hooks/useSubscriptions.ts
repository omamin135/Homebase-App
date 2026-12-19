import { useLoaded } from '../../../core/ui/hooks/useLoaded';
import { toRow } from '../service';
import { subscriptionService, today } from './subscriptionService';

// Rows are worked out for the day they are loaded; screens reload on focus.
const loadSubscriptions = async () => {
  const day = today();
  const [subscriptions, categories] = await Promise.all([
    subscriptionService.listSubscriptions(),
    subscriptionService.listCategories(),
  ]);
  return { today: day, rows: subscriptions.map((s) => toRow(s, day)), categories };
};

/**
 * Every subscription (any status) with its next charge and costs worked out for
 * today, plus the categories in creation order (which decides their colours).
 */
export function useSubscriptions() {
  return useLoaded(loadSubscriptions);
}
