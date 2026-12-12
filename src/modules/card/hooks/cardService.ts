import { sqliteCardRepository } from '../repository';
import { createCardService } from '../service';

// The one service instance the card hooks share, wired to the SQLite repository.
export const cardService = createCardService(sqliteCardRepository);
