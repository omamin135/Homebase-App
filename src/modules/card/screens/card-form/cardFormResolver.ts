import type { FieldErrors, Resolver } from 'react-hook-form';
import { buildCardInput } from '../../service';
import type { CardFormValues } from '../../types';

type FieldError = { type: string; message: string };
const fieldError = (message: string): FieldError => ({ type: 'validate', message });

// Runs the service's validation inside react-hook-form, so errors show inline
// next to their fields and clear as soon as the user fixes them.
export const cardFormResolver: Resolver<CardFormValues> = async (values) => {
  const built = buildCardInput(values);
  if (built.ok) return { values, errors: {} };

  const errors: FieldErrors<CardFormValues> = {};
  if (built.errors.name) errors.name = fieldError(built.errors.name);
  if (built.errors.state) errors.state = fieldError(built.errors.state);
  if (built.errors.postalCode) errors.postalCode = fieldError(built.errors.postalCode);
  const methodErrors = built.errors.methods.map((m) => (m.value ? { value: fieldError(m.value) } : undefined));
  if (methodErrors.some((m) => m !== undefined)) {
    errors.methods = methodErrors as unknown as FieldErrors<CardFormValues>['methods'];
  }
  return { values: {}, errors };
};
