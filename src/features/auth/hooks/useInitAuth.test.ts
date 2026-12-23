import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import { TEST_USER } from '../../../test/mocks/handlers';
import { server } from '../../../test/mocks/server';
import { useAuthStore } from '../stores/authStore';
import { useInitAuth } from './useInitAuth';

async function start() {
  const { result } = renderHook(() => useInitAuth());
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  return useAuthStore.getState();
}

describe('useInitAuth', () => {
  beforeEach(() => {
    useAuthStore.getState().clearAuth();
    useAuthStore.setState({ isLoading: true });
    localStorage.setItem('tast:sessionActive', '1');
  });

  it('restores the session of a returning visitor', async () => {
    const state = await start();

    expect(state.isAuthenticated).toBe(true);
    expect(state.user).toEqual(TEST_USER);
  });

  it('forgets a session the server refuses', async () => {
    server.use(http.post('*/token/refresh/', () => HttpResponse.json(null, { status: 401 })));

    const state = await start();

    expect(state.isAuthenticated).toBe(false);
    expect(localStorage.getItem('tast:sessionActive')).toBeNull();
  });

  it('remembers the session when the server can not be reached', async () => {
    server.use(http.post('*/token/refresh/', () => HttpResponse.error()));

    const state = await start();

    expect(state.isAuthenticated).toBe(false);
    expect(localStorage.getItem('tast:sessionActive')).toBe('1');
  });
});
