import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { HttpError } from '@nimoh-digital-solutions/tast-utils';
import { getHttpErrorMessage } from '@services/apiErrors';
import { handleHttpError } from '@services/errorHandlers';

/**
 * Show what the server refused in a form. Messages about a field of the form go
 * to that field, everything else to the form-wide `root` error.
 *
 * @param fields   Names of the fields the form shows.
 * @param fallback Used when the server gives no reason, for example when offline.
 */
export function applyServerError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
  fallback: string,
): void {
  const fieldErrors = error instanceof HttpError ? handleHttpError(error).fieldErrors : [];

  const formWide: string[] = [];
  for (const { name, message } of fieldErrors) {
    const field = fields.find(f => f === name);
    if (field) setError(field, { type: 'server', message });
    else formWide.push(message);
  }

  if (formWide.length > 0) {
    setError('root', { type: 'server', message: formWide.join(' ') });
  } else if (fieldErrors.length === 0) {
    const message =
      error instanceof HttpError && error.status < 500
        ? getHttpErrorMessage(error, fallback)
        : fallback;
    setError('root', { type: 'server', message });
  }
}
