import { createMemoryRouter, RouterProvider } from 'react-router-dom';

import { ThemeProvider } from '@contexts';
import { routes } from '@routes/config/routesConfig';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { TEST_ACCESS_TOKEN, TEST_USER } from '../../../test/mocks/handlers';
import { server } from '../../../test/mocks/server';
import { useAuthStore } from '../stores/authStore';

vi.mock('@pages/HomePage/HomePage', () => ({ default: () => <p>Home page</p> }));

/** Open an address in the real route table, as the links in the emails do. */
function open(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
  return router;
}

// The pages load on demand, which can take longer than the time a query waits
beforeAll(async () => {
  await Promise.all([import('@features/auth'), import('@pages/SettingsPage/SettingsPage')]);
}, 30_000);

it('returns to the requested page after signing in', async () => {
  useAuthStore.getState().clearAuth();
  const user = userEvent.setup();
  const router = open('/settings');

  await user.type(await screen.findByLabelText('Email or Username'), 'test@example.com');
  await user.type(screen.getByLabelText('Password'), 'password123');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));

  await waitFor(() => expect(router.state.location.pathname).toBe('/settings'));
});

describe('links in emails', () => {
  beforeEach(() => useAuthStore.getState().clearAuth());

  describe('password reset', () => {
    const link = '/auth/reset-password/MQ/0b7c-token/';

    async function submit(password: string) {
      const user = userEvent.setup();
      await user.type(await screen.findByLabelText('New password'), password);
      await user.type(screen.getByLabelText('Confirm Password'), password);
      await user.click(screen.getByRole('button', { name: 'Save new password' }));
    }

    it('sets the new password', async () => {
      const received = vi.fn();
      server.use(
        http.post('*/auth/password/reset/confirm/:uid/:token/', async ({ request, params }) => {
          received({ ...params, body: await request.json() });
          return HttpResponse.json({ message: 'ok' });
        }),
      );
      open(link);
      await submit('correct horse battery');

      expect(await screen.findByText('Password changed')).toBeInTheDocument();
      expect(received).toHaveBeenCalledWith(
        expect.objectContaining({
          uid: 'MQ',
          token: '0b7c-token',
          body: {
            new_password: 'correct horse battery',
            new_password_confirm: 'correct horse battery',
          },
        }),
      );
    });

    it('offers a new link when this one has expired', async () => {
      server.use(
        http.post('*/auth/password/reset/confirm/:uid/:token/', () =>
          HttpResponse.json(
            {
              type: 'about:blank',
              title: 'Validation Error',
              status: 400,
              detail: { token: ['Reset token has expired.'] },
            },
            { status: 400 },
          ),
        ),
      );
      open(link);
      await submit('correct horse battery');

      expect(await screen.findByRole('alert')).toHaveTextContent('Reset token has expired.');
      expect(screen.getByRole('link', { name: 'Request a new link' })).toBeInTheDocument();
    });
  });

  describe('email verification', () => {
    it('signs in with the one-time token and removes it from the address', async () => {
      server.use(
        http.post('*/auth/exchange-token/', async ({ request }) => {
          expect(await request.json()).toEqual({ exchange_token: 'once' });
          return HttpResponse.json({
            access_token: TEST_ACCESS_TOKEN,
            expires_in: 900,
            token_type: 'Bearer',
            user: TEST_USER,
          });
        }),
      );
      const router = open('/auth/verified?exchange_token=once');

      expect(await screen.findByText('Home page')).toBeInTheDocument();
      expect(router.state.location.search).toBe('');
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
    });

    it('asks for the second factor when the account has one', async () => {
      server.use(
        http.post('*/auth/exchange-token/', () =>
          HttpResponse.json(
            { two_factor_required: true, challenge_token: 'c', expires_in: 300 },
            { status: 202 },
          ),
        ),
      );
      open('/auth/verified?exchange_token=once');

      expect(await screen.findByLabelText('Verification code')).toBeInTheDocument();
    });

    it('asks to sign in when the token was already used', async () => {
      server.use(
        http.post('*/auth/exchange-token/', () => HttpResponse.json(null, { status: 400 })),
      );
      open('/auth/verified?exchange_token=used');

      expect(await screen.findByText('Email address confirmed')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    });

    it('can send a new link when the old one does not work', async () => {
      const received = vi.fn();
      server.use(
        http.post('*/auth/email/resend/', async ({ request }) => {
          received(await request.json());
          return HttpResponse.json({ message: 'ok' });
        }),
      );
      const user = userEvent.setup();
      open('/auth/verify-error?reason=verification_failed');

      await user.type(await screen.findByLabelText('Email Address'), 'ada@example.com');
      await user.click(screen.getByRole('button', { name: 'Send the email again' }));

      await waitFor(() => expect(received).toHaveBeenCalledWith({ email: 'ada@example.com' }));
      expect(await screen.findByText(/a new email is on its way/)).toBeInTheDocument();
    });
  });
});
