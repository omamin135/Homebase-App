import type { FieldErrors, Resolver } from 'react-hook-form';
import { buildItemInput } from '../../service';
import type { ShoppingItemFormValues } from '../../types';

// Runs the service's validation inside react-hook-form, so the error shows
// inline under the name and clears as soon as it is fixed.
export const itemFormResolver: Resolver<ShoppingItemFormValues> = async (values) => {
  const built = buildItemInput(values);
  if (built.ok) return { values, errors: {} };

  const errors: FieldErrors<ShoppingItemFormValues> = {
    name: { type: 'validate', message: built.errors.name },
  };
  return { values: {}, errors };
};
