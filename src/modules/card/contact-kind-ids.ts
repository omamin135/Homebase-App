// Fixed Ids of the seeded Card_ContactKind rows. They must match the seed
// migration (drizzle/*_seed_card_contact_kinds.sql) and never change: contact
// methods reference them, and they must be the same on every install and backup.
export const ContactKindId = {
  Mobile: '9ec91be8-8863-4a76-8ba6-d1b882448af5',
  WorkPhone: '5dd4f12f-504f-44fd-b28b-37d29e8855bc',
  Office: 'd25916f6-9e96-4de4-836b-44f67d45d58a',
  Appointments: 'c87bb51b-73ec-46ca-ba2c-e775d8f1c945',
  HomePhone: '11146ee1-8f5e-45ee-b11e-f7b3a89a6736',
  Fax: '80f69979-91ca-4d00-a8e4-0e6204283119',
  Email: 'e2160ae7-1b7a-4c5d-9365-d9e4aaa26867',
  Website: 'c2a91088-0058-4fc8-a59c-12528b6595d4',
} as const;

/** Display order of the kinds: in pickers and on the card. */
export const CONTACT_KIND_ORDER: readonly string[] = [
  ContactKindId.Mobile,
  ContactKindId.WorkPhone,
  ContactKindId.Office,
  ContactKindId.Appointments,
  ContactKindId.HomePhone,
  ContactKindId.Fax,
  ContactKindId.Email,
  ContactKindId.Website,
];
