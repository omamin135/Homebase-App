import { useLoaded } from '../../../core/ui/hooks/useLoaded';
import { cardService } from './cardService';

const loadCards = () => cardService.listCards();

/** Every card, newest first: for the card list. */
export function useCards() {
  return useLoaded(loadCards);
}
