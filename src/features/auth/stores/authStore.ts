import { API } from '@configs/apiEndpoints';
import { HttpError } from '@nimoh-digital-solutions/tast-utils';
import { getHttpErrorMessage } from '@services/apiErrors';
import { SUPPRESS_TOAST_HEADER } from '@services/errorHandlers';
import { queryClient } from '@services/queryClient';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import type {
  AuthActions,
  AuthState,
  AuthUser,
  LoginPayload,
  LoginResponse,
  RefreshResponse,
  SignInResponse,
} from '../types/auth.types';

// ---------------------------------------------------------------------------
// Module-scoped CSRF token
// ---------------------------------------------------------------------------

/**
 * CSRF token fetched from the BE on app init.
 * Stored in module scope (not in Zustand) because it has no reactive
 * consumers — it's only read by the request interceptor.
 */
let csrfToken: string | null = null;

/** Read the current CSRF token (used by the CSRF interceptor). */
export function getCsrfToken(): string | null {
  return csrfToken;
}

/** Update the CSRF token (called during init and after refresh). */
export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

// ---------------------------------------------------------------------------
// Token-refresh concurrency guard
// ---------------------------------------------------------------------------

/**
 * When multiple 401 responses arrive simultaneously, we must ensure only
 * one refresh request is in-flight. All concurrent callers await the same
 * promise to avoid a thundering-herd effect.
 */
let refreshPromise: Promise<boolean> | null = null;

/** The access token in a refresh response, under its new or its old name. */
export function readAccessToken(data: RefreshResponse): string {
  const token = data.access_token ?? data.access;
  if (!token) throw new Error('Refresh response contains no access token');
  return token;
}

/**
 * True when the server refused the session. A network error, timeout or 5xx is
 * not a refusal: the refresh cookie may still be valid.
 */
export function isSessionRejected(error: unknown): boolean {
  return error instanceof HttpError && [400, 401, 403].includes(error.status);
}

// ---------------------------------------------------------------------------
// Auth Store
// ---------------------------------------------------------------------------

export type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(devtools((set, get) => ({
  // -- State ----------------------------------------------------------------
  accessToken: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  twoFactorChallenge: null,

  // -- Actions --------------------------------------------------------------

  setAuth: (token: string, user: AuthUser) => {
    localStorage.setItem('tast:sessionActive', '1');
    set({
      accessToken: token,
      user,
      isAuthenticated: true,
      isLoading: false,
      error: null,
      twoFactorChallenge: null,
    });
    // Set Sentry user context for error attribution
    void import('@configs/sentry').then(({ setSentryUser }) => {
      setSentryUser({ id: user.id });
    });
  },

  clearAuth: () => {
    localStorage.removeItem('tast:sessionActive');
    // The next user of this browser must not see data of the previous one
    if (get().user) queryClient.clear();
    set({
      accessToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      twoFactorChallenge: null,
    });
    // Clear Sentry user context on deauth
    void import('@configs/sentry').then(({ setSentryUser }) => {
      setSentryUser(null);
    });
  },

  login: async (credentials: LoginPayload) => {
    set({ isLoading: true, error: null });
    try {
      // Dynamic import to avoid circular dependency:
      // authStore → http → auth interceptor → authStore
      const { http } = await import('@services');

      const { data } = await http.post<SignInResponse>(
        API.auth.login,
        credentials,
        // The form shows the error itself
        { headers: { [SUPPRESS_TOAST_HEADER]: 'true' } },
      );

      return get().completeSignIn(data);
    } catch (error: unknown) {
      set({ isLoading: false, error: getHttpErrorMessage(error, 'Login failed') });
      throw error;
    }
  },

  completeSignIn: (response: SignInResponse) => {
    if ('two_factor_required' in response) {
      set({ twoFactorChallenge: response.challenge_token, isLoading: false, error: null });
      return 'two_factor_required';
    }
    get().setAuth(response.access_token, response.user);
    return 'signed_in';
  },

  verifyTwoFactor: async (code: string) => {
    const { http } = await import('@services');
    const { data } = await http.post<LoginResponse>(
      API.auth.twoFactorVerify,
      { challenge_token: get().twoFactorChallenge, code },
      { headers: { [SUPPRESS_TOAST_HEADER]: 'true' } },
    );
    get().setAuth(data.access_token, data.user);
  },

  cancelTwoFactor: () => set({ twoFactorChallenge: null, error: null }),

  logout: async () => {
    set({ isLoading: true });
    try {
      const { http } = await import('@services');
      await http.post(`${API.auth.logout}`, {});
    } catch (error: unknown) {
      // Log but don't block — we clear state regardless
      const { logger } = await import('@utils/logger');
      logger.warn('[auth] Logout request failed', { error });
    } finally {
      get().clearAuth();
      setCsrfToken(null);
    }
  },

  refreshToken: async () => {
    // Deduplicate concurrent refresh calls
    if (refreshPromise) return refreshPromise;

    refreshPromise = (async (): Promise<boolean> => {
      // Snapshot authenticated state before the request so we can detect
      // if clearAuth was called while the refresh was in-flight.
      const wasAuthenticated = get().isAuthenticated;

      try {
        const { http } = await import('@services');

        // The httpOnly refresh cookie is sent automatically by the browser
        const { data } = await http.post<RefreshResponse>(
          API.auth.refresh,
          {},
        );

        // Guard against a race where logout / clearAuth was called while
        // the refresh request was in-flight. If auth was explicitly cleared
        // during the request, don't re-set authenticated state.
        if (wasAuthenticated && !get().isAuthenticated) {
          return false;
        }

        set({
          accessToken: readAccessToken(data),
          isAuthenticated: true,
          error: null,
        });

        return true;
      } catch (error: unknown) {
        // Being offline or a server error says nothing about the session
        if (isSessionRejected(error)) get().clearAuth();
        return false;
      } finally {
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  },
}), { name: 'AuthStore', enabled: import.meta.env.DEV }));
