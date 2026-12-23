import { useLoaded } from '../../../core/ui/hooks/useLoaded';
import { shoppingService } from './shoppingService';

const loadItems = () => shoppingService.listItems();

/** Every item on the list, oldest first. Split it for display with `splitList`. */
export function useShoppingList() {
  return useLoaded(loadItems);
}
