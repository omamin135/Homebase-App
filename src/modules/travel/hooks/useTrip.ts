import { useCallback } from 'react';
import { useLoaded } from '../../../core/ui/hooks/useLoaded';
import { today, travelService } from './travelService';

/** One trip with its packing list, to-dos and the categories. `data` is null if it does not exist. */
export function useTrip(id: string) {
  const load = useCallback(async () => {
    const detail = await travelService.getTrip(id);
    return detail && { ...detail, today: today() };
  }, [id]);
  return useLoaded(load);
}
