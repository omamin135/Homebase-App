import type { FieldErrors, FieldValues, Resolver } from 'react-hook-form';

type Built = { ok: true } | { ok: false; errors: Record<string, string | undefined> };

/**
 * Runs one of the service's validators inside react-hook-form, so its messages
 * show inline under their fields and clear as soon as they are fixed.
 */
export function formResolver<T extends FieldValues>(build: (values: T) => Built): Resolver<T> {
  return async (values) => {
    const built = build(values);
    if (built.ok) return { values, errors: {} };
    const errors = Object.fromEntries(
      Object.entries(built.errors)
        .filter(([, message]) => message !== undefined)
        .map(([field, message]) => [field, { type: 'validate', message }]),
    );
    return { values: {}, errors: errors as FieldErrors<T> };
  };
}
