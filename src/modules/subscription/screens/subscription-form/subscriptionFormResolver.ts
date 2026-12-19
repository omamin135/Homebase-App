import type { FieldErrors, Resolver } from 'react-hook-form';
import { buildSubscriptionInput } from '../../service';
import type { SubscriptionFormValues } from '../../types';

const fieldError = (message: string) => ({ type: 'validate', message });

// Runs the service's validation inside react-hook-form, so errors show inline
// next to their fields and clear as soon as the user fixes them.
export const subscriptionFormResolver: Resolver<SubscriptionFormValues> = async (values) => {
  const built = buildSubscriptionInput(values);
  if (built.ok) return { values, errors: {} };

  const errors: FieldErrors<SubscriptionFormValues> = {};
  if (built.errors.name) errors.name = fieldError(built.errors.name);
  if (built.errors.price) errors.price = fieldError(built.errors.price);
  if (built.errors.intervalCount) errors.intervalCount = fieldError(built.errors.intervalCount);
  if (built.errors.billingDate) errors.billingDate = fieldError(built.errors.billingDate);
  return { values: {}, errors };
};
