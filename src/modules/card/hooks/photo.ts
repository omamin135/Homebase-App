/**
 * One side's photo while the form is open: the saved one (by Id), a new scan
 * not saved yet (a local file), or none.
 */
export type PhotoState = { kind: 'saved'; imageId: string } | { kind: 'new'; uri: string } | null;
