import { sqliteShoppingRepository } from '../repository';
import { createShoppingService } from '../service';

// The one service instance the shopping hooks share, wired to the SQLite repository.
export const shoppingService = createShoppingService(sqliteShoppingRepository);
