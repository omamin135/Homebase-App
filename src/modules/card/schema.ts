import { customType, index, integer, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { baseTable } from '../../core/db/base-columns';

// Raw bytes in a BLOB column. expo-sqlite hands BLOBs over as Uint8Array.
const bytes = customType<{ data: Uint8Array; driverData: Uint8Array }>({
  dataType: () => 'blob',
  fromDriver: (value) => (value instanceof Uint8Array ? value : new Uint8Array(value as ArrayBuffer)),
});

// One business card: who it is and where you met them.
export const cardCard = baseTable('Card_Card', {
  name: text('Name').notNull(),
  jobTitle: text('JobTitle').notNull().default(''),
  company: text('Company').notNull().default(''),
  // Event or place where the card was handed over.
  metAt: text('MetAt').notNull().default(''),
  notes: text('Notes').notNull().default(''),
  // Postal address in parts (added after the table was created, so after the audit columns).
  addressLine1: text('AddressLine1').notNull().default(''),
  addressLine2: text('AddressLine2').notNull().default(''),
  city: text('City').notNull().default(''),
  state: text('State').notNull().default(''),
  postalCode: text('PostalCode').notNull().default(''),
});

// Seeded reference table (see the seed migration): Mobile, Work phone, Email, ...
// Rows have fixed Ids (contact-kind-ids.ts).
export const cardContactKind = baseTable('Card_ContactKind', {
  name: text('Name').notNull(),
});

// A phone number, email or website on a card.
export const cardContactMethod = baseTable(
  'Card_ContactMethod',
  {
    cardId: text('CardId')
      .notNull()
      .references(() => cardCard.id, { onDelete: 'cascade' }),
    contactKindId: text('ContactKindId')
      .notNull()
      .references(() => cardContactKind.id),
    value: text('Value').notNull(),
  },
  (t) => [index('Card_ContactMethod_CardId_idx').on(t.cardId)],
);

// The scanned photo of a card's front or back, stored in the database so backups
// include it. Images are never edited: a retake deletes the row and adds a new one.
export const cardImage = baseTable(
  'Card_Image',
  {
    cardId: text('CardId')
      .notNull()
      .references(() => cardCard.id, { onDelete: 'cascade' }),
    isBack: integer('IsBack', { mode: 'boolean' }).notNull(),
    // JPEG bytes.
    imageData: bytes('ImageData').notNull(),
  },
  (t) => [uniqueIndex('Card_Image_CardId_IsBack_idx').on(t.cardId, t.isBack)],
);
