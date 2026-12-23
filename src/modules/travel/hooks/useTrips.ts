import { useLoaded } from '../../../core/ui/hooks/useLoaded';
import { today, travelService } from './travelService';

const loadTrips = async () => {
  const day = today();
  return { today: day, ...(await travelService.listTrips(day)) };
};

/** Every trip, split into upcoming and past, with today's date for showing how far off they are. */
export function useTrips() {
  return useLoaded(loadTrips);
}
