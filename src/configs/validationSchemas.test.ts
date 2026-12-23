import i18n from 'i18next';
import { describe, expect, it } from 'vitest';

import { createLoginSchema, createRegisterSchema } from './validationSchemas';

const valid = {
  first_name: 'Ada',
  last_name: 'Lovelace',
  username: 'ada',
  email: 'ada@example.com',
  password: 'correct horse battery',
  password_confirm: 'correct horse battery',
  privacy_policy_accepted: true,
  terms_of_service_accepted: true,
};

function problems(change: Partial<typeof valid>): Record<string, string> {
  const result = createRegisterSchema(i18n.t).safeParse({ ...valid, ...change });
  return Object.fromEntries((result.error?.issues ?? []).map(i => [String(i.path[0]), i.message]));
}

describe('createRegisterSchema', () => {
  it('accepts a long password without digits or capitals, like the backend', () => {
    expect(problems({})).toEqual({});
  });

  it.each([
    [{ password: 'Short1!', password_confirm: 'Short1!' }, 'password', 'at least 12'],
    [{ password_confirm: 'something else' }, 'password_confirm', 'do not match'],
    [{ username: 'ada@example.com' }, 'username', "can't contain"],
    [{ email: 'ada' }, 'email', 'valid email'],
    [{ terms_of_service_accepted: false }, 'terms_of_service_accepted', 'terms of service'],
  ])('refuses %j', (change, field, message) => {
    expect(problems(change)[field]).toContain(message);
  });
});

describe('createLoginSchema', () => {
  it('accepts passwords from before the current rules', () => {
    const values = { email_or_username: 'ada', password: 'old' };
    expect(createLoginSchema(i18n.t).safeParse(values).success).toBe(true);
  });
});
