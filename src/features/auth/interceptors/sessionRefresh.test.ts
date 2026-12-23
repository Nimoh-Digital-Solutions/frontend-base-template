import { http } from '@services';
import { http as mock, HttpResponse } from 'msw';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { server } from '../../../test/mocks/server';
import { useAuthStore } from '../stores/authStore';
import { initAuthInterceptors } from '.';

/** The whole chain: HTTP client, interceptors and store against a fake server. */
describe('session refresh', () => {
  beforeAll(() => initAuthInterceptors());

  beforeEach(() => {
    useAuthStore.setState({ accessToken: 'expired', user: null, isAuthenticated: true });
    server.use(
      mock.get('*/api/v1/items/', ({ request }) =>
        request.headers.get('Authorization') === 'Bearer refreshed-access-token'
          ? HttpResponse.json(['item'])
          : HttpResponse.json({ detail: 'expired' }, { status: 401 }),
      ),
    );
  });

  it('refreshes once for parallel requests and repeats them', async () => {
    let refreshes = 0;
    server.events.on('request:start', ({ request }) => {
      if (request.url.includes('/token/refresh/')) refreshes += 1;
    });

    const results = await Promise.all([http.get('/api/v1/items/'), http.get('/api/v1/items/')]);

    expect(results.map(r => r.data)).toEqual([['item'], ['item']]);
    expect(refreshes).toBe(1);
    server.events.removeAllListeners();
  });

  it('ends the session when the refresh is refused', async () => {
    server.use(
      mock.post('*/api/v1/auth/token/refresh/', () => HttpResponse.json(null, { status: 401 })),
    );

    await expect(http.get('/api/v1/items/')).rejects.toMatchObject({ status: 401 });
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
