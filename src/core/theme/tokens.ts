// Central design tokens. Source of truth: claude_docs/design_system/UI_Design_System.md.
// Screens must read colors from here, never hardcode hex values.

export type ModuleTheme = { primary: string; container: string; subtle: string };

// Candidate accent sets, kept for reference. When a module is built, copy one
// of these into `modules` under the module's key (and delete it here). Not
// used directly by any screen.
export const accentPalette = {
  terracotta: { primary: '#BB735E', container: '#F3E3DE', subtle: '#FAF2EF' },
  sage: { primary: '#789477', container: '#E4EDE2', subtle: '#F2F6F0' },
  teal: { primary: '#087F80', container: '#D9EEEE', subtle: '#EFF8F7' },
  rose: { primary: '#C16F7E', container: '#F4E2E6', subtle: '#FBF2F4' },
} as const satisfies Record<string, ModuleTheme>;

// Colours the user's own groupings can take (tags, folders). Separate from
// module accents: a module tags its content with these, so they can repeat
// hues from `accentPalette` without being taken out of it. Charcoal text on
// `container`; `primary` for dots, borders, checks and icons.
export const categoryPalette = {
  blue: { primary: '#527DAA', container: '#E0EAF4' },
  terracotta: { primary: '#BB735E', container: '#F3E3DE' },
  teal: { primary: '#087F80', container: '#D9EEEE' },
  amber: { primary: '#C58A36', container: '#F5E9D5' },
  lavender: { primary: '#8876AA', container: '#EAE4F3' },
  rose: { primary: '#C16F7E', container: '#F4E2E6' },
  sage: { primary: '#789477', container: '#E4EDE2' },
} as const satisfies Record<string, { primary: string; container: string }>;

export type CategoryColor = { primary: string; container: string };

// One accent set per module, added only when that module is being built.
const modules = {
  recipe: { primary: '#64866C', container: '#E3ECE4', subtle: '#F2F6F2' },
  card: { primary: '#527DAA', container: '#E0EAF4', subtle: '#F1F5FA' },
  // Berry: a new set, not from the spare palette. Pink-leaning so it stays
  // distinct in hue from the orange-red danger colour.
  subscription: { primary: '#9C3D5A', container: '#F0DDE3', subtle: '#F9F0F3' },
  // Violet: Lavender's tints with a deeper primary, so white text on it passes
  // contrast (about 5.8:1; Lavender's own #8876AA does not).
  shopping: { primary: '#6E5A9E', container: '#EAE4F3', subtle: '#F5F2F9' },
  // Ochre: Amber's tints with a deeper primary, so white text on it passes
  // contrast (about 5.4:1; Amber's own #C58A36 does not).
  travel: { primary: '#8F6118', container: '#F5E9D5', subtle: '#FBF6EC' },
} as const satisfies Record<string, ModuleTheme>;

export const colors = {
  neutral: {
    background: { primary: '#F5F6F4', secondary: '#ECEFEC', tertiary: '#E2E6E3' },
    surface: { primary: '#FFFFFF' },
    text: { primary: '#343A38', secondary: '#858D88' },
    border: { subtle: '#E5E9E6' },
    icon: { muted: '#858D88' },
    // Android press ripple. onLight: on white/neutral surfaces (charcoal at
    // 12%). onDark: on charcoal or accent fills (white at 24%).
    ripple: { onLight: 'rgba(52, 58, 56, 0.12)', onDark: 'rgba(255, 255, 255, 0.24)' },
    // Dims the screen behind a bottom sheet or dialog (charcoal at 40%).
    scrim: 'rgba(52, 58, 56, 0.4)',
  },
  // Full-screen photo viewer: a dark stage so the photo stands out. Shades from
  // the dark-mode palette (design system section 9).
  media: {
    background: '#171B1A',
    surface: '#2D3531',
    text: { primary: '#F0F2EF', secondary: '#A2AAA5' },
    // Bars laid over a zoomed photo (background at 85%).
    overlay: 'rgba(23, 27, 26, 0.85)',
  },
  semantic: {
    danger: { primary: '#B5483F', container: '#F6E1DE' },
    success: { primary: '#4E8B5F', container: '#E0EFE4' },
  },
  modules,
} as const;

export type ModuleKey = keyof typeof modules;

// Accent set for a module. Use this rather than indexing colors.modules.
export const moduleTheme = (key: ModuleKey): ModuleTheme =>
  (modules as Record<string, ModuleTheme>)[key];

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, card: 18, pill: 999 } as const;

export const typography = {
  screenTitle: { fontSize: 26, fontWeight: '600' },
  sectionHeading: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 15, fontWeight: '400' },
  supporting: { fontSize: 13, fontWeight: '400' },
  numeric: { fontSize: 28, fontWeight: '500' },
} as const;

// The category palette in the order colours are handed out, so neighbours stay
// distinct. Colours the app assigns (not ones the user picks) are never stored:
// a record's colour is the one at its place in creation order, cycling after seven.
const CATEGORY_ORDER: readonly CategoryColor[] = [
  categoryPalette.blue,
  categoryPalette.terracotta,
  categoryPalette.teal,
  categoryPalette.amber,
  categoryPalette.lavender,
  categoryPalette.rose,
  categoryPalette.sage,
];

/** The category colour for a record at `order` (0-based) in creation order. */
export const categoryColorAt = (order: number): CategoryColor =>
  CATEGORY_ORDER[((order % CATEGORY_ORDER.length) + CATEGORY_ORDER.length) % CATEGORY_ORDER.length];
