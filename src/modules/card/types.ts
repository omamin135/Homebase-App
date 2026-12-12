// Plain domain types for the Cards module. No framework or database imports.

/** Seeded (Card_ContactKind): Mobile, Work phone, Email, ... Fixed Ids in contact-kind-ids.ts. */
export type ContactKind = {
  id: string;
  name: string;
};

export type ContactMethod = {
  id: string;
  contactKindId: string;
  /** The kind's name, e.g. "Mobile". */
  kindName: string;
  value: string;
};

/** A card in the list. */
export type CardSummary = {
  id: string;
  name: string;
  jobTitle: string;
  company: string;
  metAt: string;
  notes: string;
  /** ISO 8601, when the card was added. */
  createDate: string;
  frontImageId: string | null;
  /** Every phone number, email and website, so search can match them. */
  contactValues: string[];
};

export type Card = {
  id: string;
  name: string;
  jobTitle: string;
  company: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  metAt: string;
  notes: string;
  createDate: string;
  /** In display order (by kind, see CONTACT_KIND_ORDER). */
  methods: ContactMethod[];
  frontImageId: string | null;
  backImageId: string | null;
};

/** What to do with one side's photo on save: keep it, remove it (null) or replace it with new JPEG bytes. */
export type ImageChange = 'keep' | null | Uint8Array;

export type ContactMethodInput = {
  contactKindId: string;
  value: string;
};

/** Everything the repository saves for a card. */
export type CardInput = {
  name: string;
  jobTitle: string;
  company: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  metAt: string;
  notes: string;
  methods: ContactMethodInput[];
  front: ImageChange;
  back: ImageChange;
};

// Raw form values, as typed. The service validates and tidies them.
export type ContactMethodFormValues = {
  contactKindId: string;
  value: string;
};

export type CardFormValues = {
  name: string;
  jobTitle: string;
  company: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  metAt: string;
  notes: string;
  methods: ContactMethodFormValues[];
};

/** Inline messages for invalid fields. `methods` has one entry per form row. */
export type CardFormErrors = {
  name?: string;
  state?: string;
  postalCode?: string;
  methods: { value?: string }[];
};

export type SaveCardResult =
  | { status: 'saved'; id: string }
  | { status: 'invalid'; errors: CardFormErrors };

/** Something the user can do with a contact method or the address. */
export type ContactAction = {
  kind: 'call' | 'text' | 'email' | 'website' | 'map';
  url: string;
};
