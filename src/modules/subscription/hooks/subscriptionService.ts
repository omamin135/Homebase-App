import { localToday } from '../../../core/days';
import { sqliteSubscriptionRepository } from '../repository';
import { createSubscriptionService } from '../service';

// The one service instance the subscription hooks share, wired to the SQLite repository.
export const subscriptionService = createSubscriptionService(sqliteSubscriptionRepository);

/** Today's date in the phone's time zone, read fresh on every call. */
export const today = () => localToday(new Date());
