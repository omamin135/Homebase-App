// Plain TypeScript: no React, Expo or database imports.
import { ContactKindId } from './contact-kind-ids';
import type { CardRepository } from './repository';
import type {
  Card,
  CardFormErrors,
  CardFormValues,
  CardSummary,
  ContactAction,
  ContactMethodInput,
  ImageChange,
  SaveCardResult,
} from './types';

// Trims and collapses inner whitespace.
const tidy = (text: string) => text.trim().replace(/\s+/g, ' ');

const PHONE_KINDS: readonly string[] = [
  ContactKindId.Mobile,
  ContactKindId.WorkPhone,
  ContactKindId.Office,
  ContactKindId.Appointments,
  ContactKindId.HomePhone,
  ContactKindId.Fax,
];

export const isPhoneKind = (kindId: string) => PHONE_KINDS.includes(kindId);

/**
 * Formats a phone number as it is typed, US style: '555', '(555) 555', '(555) 555-0123'.
 * A leading 1 becomes '+1 (555) 555-0123', digits past ten become an extension
 * ('(555) 555-0123 x12'), and a number starting with any other + is left as typed.
 */
export function formatPhone(input: string): string {
  const trimmed = input.trimStart();
  if (trimmed.startsWith('+') && !trimmed.startsWith('+1')) return input;
  let digits = trimmed.replace(/\D/g, '');
  let prefix = '';
  if (digits.length > 10 && digits.startsWith('1')) {
    prefix = '+1 ';
    digits = digits.slice(1);
  }
  const area = digits.slice(0, 3);
  const exchange = digits.slice(3, 6);
  const line = digits.slice(6, 10);
  const ext = digits.slice(10);
  if (digits.length <= 3) return prefix + area;
  if (digits.length <= 6) return `${prefix}(${area}) ${exchange}`;
  return `${prefix}(${area}) ${exchange}-${line}${ext ? ` x${ext}` : ''}`;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Why a contact value is not usable, or undefined when it is fine. */
function contactProblem(kindId: string, value: string): string | undefined {
  if (isPhoneKind(kindId)) {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 3 ? undefined : 'Enter a phone number';
  }
  if (kindId === ContactKindId.Email) {
    return EMAIL_PATTERN.test(value) ? undefined : 'Enter an email like name@example.com';
  }
  if (kindId === ContactKindId.Website) {
    return !/\s/.test(value) && value.includes('.') ? undefined : 'Enter a website like example.com';
  }
  return undefined;
}

export type CardFields = Omit<CardFormValues, 'methods'> & { methods: ContactMethodInput[] };

export type BuildCardInputResult = { ok: true; fields: CardFields } | { ok: false; errors: CardFormErrors };

/**
 * Validates the raw form and tidies it for saving.
 * - Name is required.
 * - A contact row with no value is a leftover blank row and is dropped.
 * - Phone numbers need at least 3 digits; emails and websites must look like one.
 */
export function buildCardInput(form: CardFormValues): BuildCardInputResult {
  const errors: CardFormErrors = { methods: [] };

  const name = tidy(form.name);
  if (!name) errors.name = 'Enter a name';

  // A two-letter state is upper-cased; a written-out one is kept as typed.
  const rawState = tidy(form.state);
  const state = /^[a-z]{2}$/i.test(rawState) ? rawState.toUpperCase() : rawState;
  if (state && !/^[a-z .]+$/i.test(state)) errors.state = 'Letters only';
  const postalCode = form.postalCode.trim();
  if (postalCode && !/^\d{5}(-\d{4})?$/.test(postalCode)) errors.postalCode = '5-digit ZIP';

  const methods: ContactMethodInput[] = [];
  for (const row of form.methods) {
    const value = row.value.trim();
    const problem = value ? contactProblem(row.contactKindId, value) : undefined;
    errors.methods.push(problem ? { value: problem } : {});
    if (value && !problem) {
      methods.push({ contactKindId: row.contactKindId, value: isPhoneKind(row.contactKindId) ? formatPhone(value) : value });
    }
  }

  if (errors.name || errors.state || errors.postalCode || errors.methods.some((m) => m.value)) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    fields: {
      name,
      jobTitle: tidy(form.jobTitle),
      company: tidy(form.company),
      addressLine1: tidy(form.addressLine1),
      addressLine2: tidy(form.addressLine2),
      city: tidy(form.city),
      state,
      postalCode,
      metAt: tidy(form.metAt),
      notes: form.notes.trim(),
      methods,
    },
  };
}

/** The form's starting values: a saved card, or a blank one with an empty mobile row. */
export function cardFormValues(card: Card | null): CardFormValues {
  if (!card) {
    return {
      name: '',
      jobTitle: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      metAt: '',
      notes: '',
      methods: [{ contactKindId: ContactKindId.Mobile, value: '' }],
    };
  }
  return {
    name: card.name,
    jobTitle: card.jobTitle,
    company: card.company,
    addressLine1: card.addressLine1,
    addressLine2: card.addressLine2,
    city: card.city,
    state: card.state,
    postalCode: card.postalCode,
    metAt: card.metAt,
    notes: card.notes,
    methods: card.methods.map((m) => ({
      contactKindId: m.contactKindId,
      value: isPhoneKind(m.contactKindId) ? formatPhone(m.value) : m.value,
    })),
  };
}

/** "Product Designer · Lumen Studio", either part alone, or "". */
export const roleLine = (card: { jobTitle: string; company: string }) =>
  [card.jobTitle, card.company].filter(Boolean).join(' · ');

/** Cards matching every word of the query in any text field or contact value. */
export function filterCards(cards: CardSummary[], query: string): CardSummary[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return cards;
  return cards.filter((card) => {
    const haystack = [card.name, card.jobTitle, card.company, card.metAt, card.notes, ...card.contactValues]
      .join(' ')
      .toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}

// Keeps a leading + and the digits, which is what the dialer needs. An extension
// (" x12") becomes a pause (",12"), so the dialer enters it once the call connects.
const dialable = (phone: string) => phone.replace(/\s*x\s*/i, ',').replace(/(?!^\+)[^\d,]/g, '');

/** What can be done with a contact method: call and text a mobile, email an address, open a website. */
export function contactActions(kindId: string, value: string): ContactAction[] {
  if (kindId === ContactKindId.Mobile) {
    return [
      { kind: 'call', url: `tel:${dialable(value)}` },
      { kind: 'text', url: `sms:${dialable(value)}` },
    ];
  }
  // Every other phone kind except fax can be called.
  if (isPhoneKind(kindId) && kindId !== ContactKindId.Fax) {
    return [{ kind: 'call', url: `tel:${dialable(value)}` }];
  }
  if (kindId === ContactKindId.Email) return [{ kind: 'email', url: `mailto:${value}` }];
  if (kindId === ContactKindId.Website) {
    return [{ kind: 'website', url: /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}` }];
  }
  return [];
}

type AddressParts = Pick<Card, 'addressLine1' | 'addressLine2' | 'city' | 'state' | 'postalCode'>;

/** The address as display lines: street, suite, then "City, ST 12345". Empty parts are left out. */
export function addressLines(a: AddressParts): string[] {
  const region = [a.state, a.postalCode].filter(Boolean).join(' ');
  const cityLine = [a.city, region].filter(Boolean).join(', ');
  return [a.addressLine1, a.addressLine2, cityLine].filter(Boolean);
}

/** Opens the address in the maps app. */
export const mapAction = (address: AddressParts): ContactAction => ({
  kind: 'map',
  url: `geo:0,0?q=${encodeURIComponent(addressLines(address).join(', '))}`,
});

/**
 * The quick actions across the top of a card: the first call, email, website and
 * map there is, in that order.
 */
export function quickActions(card: Card): ContactAction[] {
  const all = card.methods.flatMap((m) => contactActions(m.contactKindId, m.value));
  const first = (kind: ContactAction['kind']) => all.find((a) => a.kind === kind);
  return [
    first('call'),
    first('email'),
    first('website'),
    addressLines(card).length > 0 ? mapAction(card) : undefined,
  ].filter((a): a is ContactAction => a !== undefined);
}

export type CardImages = { front: ImageChange; back: ImageChange };

export function createCardService(repo: CardRepository) {
  return {
    listCards: () => repo.listCards(),
    getCard: (id: string) => repo.getCard(id),
    getImageBytes: (imageId: string) => repo.getImageBytes(imageId),
    listContactKinds: () => repo.listContactKinds(),
    deleteCard: (id: string) => repo.deleteCard(id),

    /** Validates the form and saves it with the photo changes. */
    async saveCard(form: CardFormValues, images: CardImages, id?: string): Promise<SaveCardResult> {
      const built = buildCardInput(form);
      if (!built.ok) return { status: 'invalid', errors: built.errors };
      const savedId = await repo.saveCard({ ...built.fields, ...images }, id);
      return { status: 'saved', id: savedId };
    },
  };
}
