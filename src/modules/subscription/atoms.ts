import { atom } from 'jotai';
import type { Period, SortOrder } from './types';

// UI state for the main page, kept while the app is open so the choice survives
// leaving the module and coming back.

/** Totals and prices per month or per year. */
export const periodAtom = atom<Period>('month');

/** Main list order: next charge first, or most expensive first. */
export const sortOrderAtom = atom<SortOrder>('due');
