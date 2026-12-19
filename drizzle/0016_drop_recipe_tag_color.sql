-- Tag colours are no longer stored: the UI derives one from each tag's place in
-- creation order. Hand-written: drizzle-kit generated a table rebuild, but the
-- migrator runs inside a transaction where PRAGMA foreign_keys=OFF does nothing,
-- so DROP TABLE Recipe_Tag would cascade-delete every recipe and folder tag link.
-- SQLite (3.35+) can drop this column in place.
ALTER TABLE `Recipe_Tag` DROP COLUMN `ColorId`;
