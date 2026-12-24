import type { FieldValues, Resolver } from 'react-hook-form';

import type { z } from 'zod';

/**
 * Connects a Zod schema to React Hook Form. Reports the first problem of each
 * field, which is what the forms show.
 */
export function makeZodResolver<T extends FieldValues>(schema: z.ZodType<T>): Resolver<T> {
  return values => {
    const result = schema.safeParse(values);
    if (result.success) return { values: result.data, errors: {} };

    const errors: Record<string, { type: string; message: string }> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? 'root');
      errors[key] ??= { type: issue.code, message: issue.message };
    }
    // Cast: RHF's ResolverError<T> expects values: Record<string, never>. `never`
    // extends every type, and the values are not read when there are errors.
    return { errors: errors as never, values: {} as never };
  };
}
