import { HttpError } from '@nimoh-digital-solutions/tast-utils';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { axe } from '../../../../test/a11y.setup';
import { RegisterForm, type RegisterFormProps } from './RegisterForm';

const PASSWORD = 'correct horse battery';

async function submitForm(onSubmit: RegisterFormProps['onSubmit']) {
  const user = userEvent.setup();
  render(<RegisterForm onSubmit={onSubmit} onToggle={vi.fn()} />);

  await user.type(screen.getByLabelText('First Name'), 'Ada');
  await user.type(screen.getByLabelText('Last Name'), 'Lovelace');
  await user.type(screen.getByLabelText('Username'), 'ada');
  await user.type(screen.getByLabelText('Email Address'), 'ada@example.com');
  await user.type(screen.getByLabelText('Password'), PASSWORD);
  await user.type(screen.getByLabelText('Confirm Password'), PASSWORD);
  for (const checkbox of screen.getAllByRole('checkbox')) await user.click(checkbox);
  await user.click(screen.getByRole('button', { name: 'Create Account' }));
}

describe('RegisterForm', () => {
  const onSubmit = vi.fn<RegisterFormProps['onSubmit']>();
  beforeEach(() => {
    onSubmit.mockReset();
  });

  it('sends what the backend expects', async () => {
    await submitForm(onSubmit);

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      first_name: 'Ada',
      last_name: 'Lovelace',
      username: 'ada',
      email: 'ada@example.com',
      password: PASSWORD,
      password_confirm: PASSWORD,
      privacy_policy_accepted: true,
      terms_of_service_accepted: true,
    });
  });

  it('shows the reason of the server next to the field', async () => {
    onSubmit.mockRejectedValue(
      new HttpError(400, {
        type: 'about:blank',
        title: 'Validation Error',
        status: 400,
        detail: { username: ['This username is reserved'] },
      }),
    );
    await submitForm(onSubmit);

    expect(await screen.findByRole('alert')).toHaveTextContent('This username is reserved');
    expect(screen.getByRole('button', { name: 'Create Account' })).toBeEnabled();
  });

  it('shows a general message when the server can not be reached', async () => {
    onSubmit.mockRejectedValue(new TypeError('Failed to fetch'));
    await submitForm(onSubmit);

    expect(await screen.findByRole('alert')).toHaveTextContent('An unexpected error occurred');
  });

  it('has no axe violations', async () => {
    const { container } = render(<RegisterForm onSubmit={onSubmit} onToggle={vi.fn()} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
