import { useCallback } from 'react';
import { useLoaded } from '../../../core/ui/hooks/useLoaded';
import { cardService } from './cardService';

/** One card with its contact methods and photo Ids. `data` is null if it does not exist. */
export function useCard(id: string) {
  const load = useCallback(() => cardService.getCard(id), [id]);
  return useLoaded(load);
}
