import { and, desc, eq } from 'drizzle-orm';
import { db } from '../../core/db/client';
import { newRowBase, nowIso } from '../../core/db/ids';
import { CONTACT_KIND_ORDER } from './contact-kind-ids';
import { cardCard, cardContactKind, cardContactMethod, cardImage } from './schema';
import type { Card, CardInput, CardSummary, ContactKind, ContactMethod, ImageChange } from './types';

// The swap point: services and hooks depend on this interface, never on SQLite.
export interface CardRepository {
  /** Every card, newest first, with its contact values and front photo Id. */
  listCards(): Promise<CardSummary[]>;

  /** One card with its contact methods (in kind order) and photo Ids, or null. */
  getCard(id: string): Promise<Card | null>;

  /**
   * Creates (no `id`) or replaces (`id`) a card with its contact methods, in one
   * transaction. Each photo is kept, removed or replaced as `front` and `back`
   * say. Returns the card Id. Throws if `id` does not exist.
   */
  saveCard(input: CardInput, id?: string): Promise<string>;

  /** Permanently deletes a card with its contact methods and photos. Throws if it does not exist. */
  deleteCard(id: string): Promise<void>;

  /** The JPEG bytes of one photo, or null if it does not exist. */
  getImageBytes(imageId: string): Promise<Uint8Array | null>;

  /** The seeded contact kinds, in display order. */
  listContactKinds(): Promise<ContactKind[]>;
}

const kindRank = (kindId: string) => {
  const rank = CONTACT_KIND_ORDER.indexOf(kindId);
  return rank === -1 ? CONTACT_KIND_ORDER.length : rank;
};

const byKind = (a: { contactKindId: string; value: string }, b: { contactKindId: string; value: string }) =>
  kindRank(a.contactKindId) - kindRank(b.contactKindId) || a.value.localeCompare(b.value);

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function applyImage(tx: Tx, cardId: string, isBack: boolean, change: ImageChange) {
  if (change === 'keep') return;
  await tx.delete(cardImage).where(and(eq(cardImage.cardId, cardId), eq(cardImage.isBack, isBack)));
  if (change !== null) {
    await tx.insert(cardImage).values({ ...newRowBase(), cardId, isBack, imageData: change });
  }
}

export const sqliteCardRepository: CardRepository = {
  async listCards() {
    const cards = await db
      .select({
        id: cardCard.id,
        name: cardCard.name,
        jobTitle: cardCard.jobTitle,
        company: cardCard.company,
        metAt: cardCard.metAt,
        notes: cardCard.notes,
        createDate: cardCard.createDate,
      })
      .from(cardCard)
      .orderBy(desc(cardCard.createDate));

    // Contact values and front photos for every card in two queries, grouped here.
    const methodRows = await db
      .select({ cardId: cardContactMethod.cardId, value: cardContactMethod.value })
      .from(cardContactMethod);
    const valuesByCard = new Map<string, string[]>();
    for (const row of methodRows) {
      const values = valuesByCard.get(row.cardId) ?? [];
      values.push(row.value);
      valuesByCard.set(row.cardId, values);
    }

    const fronts = await db
      .select({ cardId: cardImage.cardId, id: cardImage.id })
      .from(cardImage)
      .where(eq(cardImage.isBack, false));
    const frontByCard = new Map(fronts.map((f) => [f.cardId, f.id]));

    return cards.map((c) => ({
      ...c,
      frontImageId: frontByCard.get(c.id) ?? null,
      contactValues: valuesByCard.get(c.id) ?? [],
    }));
  },

  async getCard(id) {
    const [card] = await db
      .select({
        id: cardCard.id,
        name: cardCard.name,
        jobTitle: cardCard.jobTitle,
        company: cardCard.company,
        addressLine1: cardCard.addressLine1,
        addressLine2: cardCard.addressLine2,
        city: cardCard.city,
        state: cardCard.state,
        postalCode: cardCard.postalCode,
        metAt: cardCard.metAt,
        notes: cardCard.notes,
        createDate: cardCard.createDate,
      })
      .from(cardCard)
      .where(eq(cardCard.id, id));
    if (!card) return null;

    const methods: ContactMethod[] = (
      await db
        .select({
          id: cardContactMethod.id,
          contactKindId: cardContactMethod.contactKindId,
          kindName: cardContactKind.name,
          value: cardContactMethod.value,
        })
        .from(cardContactMethod)
        .innerJoin(cardContactKind, eq(cardContactMethod.contactKindId, cardContactKind.id))
        .where(eq(cardContactMethod.cardId, id))
    ).sort(byKind);

    // Only the Ids: the bytes are read separately, when a photo is shown.
    const images = await db
      .select({ id: cardImage.id, isBack: cardImage.isBack })
      .from(cardImage)
      .where(eq(cardImage.cardId, id));

    return {
      ...card,
      methods,
      frontImageId: images.find((i) => !i.isBack)?.id ?? null,
      backImageId: images.find((i) => i.isBack)?.id ?? null,
    };
  },

  async saveCard(input, id) {
    return db.transaction(async (tx) => {
      const name = input.name.trim();
      if (!name) throw new Error('A card needs a name');
      const fields = {
        name,
        jobTitle: input.jobTitle,
        company: input.company,
        addressLine1: input.addressLine1,
        addressLine2: input.addressLine2,
        city: input.city,
        state: input.state,
        postalCode: input.postalCode,
        metAt: input.metAt,
        notes: input.notes,
      };

      let cardId: string;
      if (id === undefined) {
        const base = newRowBase();
        await tx.insert(cardCard).values({ ...base, ...fields });
        cardId = base.id;
      } else {
        const updated = await tx
          .update(cardCard)
          .set({ ...fields, modifiedDate: nowIso() })
          .where(eq(cardCard.id, id))
          .returning({ id: cardCard.id });
        if (updated.length === 0) throw new Error('This card no longer exists');
        cardId = id;
        await tx.delete(cardContactMethod).where(eq(cardContactMethod.cardId, cardId));
      }

      if (input.methods.length > 0) {
        await tx.insert(cardContactMethod).values(
          input.methods.map((m) => ({
            ...newRowBase(),
            cardId,
            contactKindId: m.contactKindId,
            value: m.value,
          })),
        );
      }

      await applyImage(tx, cardId, false, input.front);
      await applyImage(tx, cardId, true, input.back);
      return cardId;
    });
  },

  async deleteCard(id) {
    const deleted = await db.delete(cardCard).where(eq(cardCard.id, id)).returning({ id: cardCard.id });
    if (deleted.length === 0) throw new Error('This card no longer exists');
  },

  async getImageBytes(imageId) {
    const [row] = await db
      .select({ imageData: cardImage.imageData })
      .from(cardImage)
      .where(eq(cardImage.id, imageId));
    return row?.imageData ?? null;
  },

  async listContactKinds() {
    const rows = await db.select({ id: cardContactKind.id, name: cardContactKind.name }).from(cardContactKind);
    return rows.sort((a, b) => kindRank(a.id) - kindRank(b.id));
  },
};
