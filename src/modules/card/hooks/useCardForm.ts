import { useCallback } from 'react';
import { useLoaded } from '../../../core/ui/hooks/useLoaded';
import { cardFormValues } from '../service';
import { cardService } from './cardService';

/**
 * Starting values for the card form, the contact kinds and the saved photo Ids.
 * Without an Id it is a blank card. `data` is null if the card does not exist.
 */
export function useCardForm(id?: string) {
  const load = useCallback(async () => {
    const [card, kinds] = await Promise.all([
      id === undefined ? Promise.resolve(null) : cardService.getCard(id),
      cardService.listContactKinds(),
    ]);
    if (id !== undefined && !card) return null;
    return {
      values: cardFormValues(card),
      kinds,
      frontImageId: card?.frontImageId ?? null,
      backImageId: card?.backImageId ?? null,
    };
  }, [id]);
  return useLoaded(load);
}
