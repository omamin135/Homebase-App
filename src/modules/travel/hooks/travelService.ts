import { localToday } from '../../../core/days';
import { sqliteTravelRepository } from '../repository';
import { createTravelService } from '../service';

// The one service instance the travel hooks share, wired to the SQLite repository.
export const travelService = createTravelService(sqliteTravelRepository);

/** Today's date in the phone's time zone, read fresh on every call. */
export const today = () => localToday(new Date());
