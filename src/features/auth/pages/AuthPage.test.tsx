import { MemoryRouter, Route,Routes } from 'react-router-dom';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach,describe, expect, it, vi } from 'vitest';

import { TEST_ACCESS_TOKEN, TEST_USER } from '../../../test/mocks/handlers';
import { server } from '../../../test/mocks/server';
import { useAuthStore } from '../stores/authStore';
import { AuthPage } from './AuthPage';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function resetStore() {
  useAuthStore.setState({
    accessToken: null,
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    twoFactorChallenge: null,
  });
}

function renderAuthPage(initialEntries: string[] = ['/login']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('AuthPage — sign in', () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it('renders the sign-in heading and form', () => {
    renderAuthPage();

    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it('successful login navigates to home page', async () => {
    const user = userEvent.setup();
    renderAuthPage();

    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Home page')).toBeInTheDocument();
    });

    // Store should have the user authenticated
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('shows server error on failed login', async () => {
    // Override handler to return 401
    server.use(
      http.post('*/api/v1/auth/login/', () => {
        return HttpResponse.json(
          { detail: 'Invalid credentials' },
          { status: 401 },
        );
      }),
    );

    const user = userEvent.setup();
    renderAuthPage();

    await user.type(screen.getByLabelText(/email/i), 'wrong@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpassword');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().error).toBeTruthy();
    });
  });

  it('navigates to returnUrl after successful login', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: '/login', state: { returnUrl: '/dashboard' } },
        ]}
      >
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/" element={<p>Home page</p>} />
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Dashboard page')).toBeInTheDocument();
    });
  });

  describe('with two-factor authentication', () => {
    const verify = vi.fn();

    beforeEach(() => {
      verify.mockReset();
      server.use(
        http.post('*/api/v1/auth/login/', () =>
          HttpResponse.json(
            { two_factor_required: true, challenge_token: 'challenge-1', expires_in: 300 },
            { status: 202 },
          ),
        ),
        http.post('*/api/v1/auth/2fa/verify/', async ({ request }) => {
          const body = (await request.json()) as { code: string };
          verify(body);
          return body.code === '123456'
            ? HttpResponse.json({
                access_token: TEST_ACCESS_TOKEN,
                expires_in: 900,
                token_type: 'Bearer',
                user: TEST_USER,
              })
            : HttpResponse.json(
                { type: 'about:blank', title: '2FA', status: 400, detail: 'Invalid code.' },
                { status: 400 },
              );
        }),
      );
    });

    async function enterPassword() {
      const user = userEvent.setup();
      renderAuthPage();
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      await user.click(screen.getByRole('button', { name: /sign in/i }));
      return { user, code: await screen.findByLabelText('Verification code') };
    }

    it('asks for the code before signing in', async () => {
      const { user, code } = await enterPassword();
      expect(useAuthStore.getState().isAuthenticated).toBe(false);

      await user.type(code, '123456');
      await user.click(screen.getByRole('button', { name: 'Verify' }));

      expect(await screen.findByText('Home page')).toBeInTheDocument();
      expect(verify).toHaveBeenCalledWith({ challenge_token: 'challenge-1', code: '123456' });
      expect(useAuthStore.getState().accessToken).toBe(TEST_ACCESS_TOKEN);
    });

    it('shows that a code is wrong, and can go back', async () => {
      const { user, code } = await enterPassword();

      await user.type(code, '000000');
      await user.click(screen.getByRole('button', { name: 'Verify' }));
      expect(await screen.findByRole('alert')).toHaveTextContent('Invalid code.');

      await user.click(screen.getByRole('button', { name: /back to login/i }));
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });
  });
});
