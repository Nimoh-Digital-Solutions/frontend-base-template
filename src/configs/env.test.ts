import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('env', () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllEnvs());

  it('treats an empty value as not set', async () => {
    // .env.example tells you to leave it empty behind a reverse proxy
    vi.stubEnv('VITE_API_URL', '');
    const { APP_CONFIG } = await import('./appConfig');

    expect(APP_CONFIG.apiUrl).toBe('');
    expect(APP_CONFIG.wsUrl).toBe(window.location.origin.replace('http', 'ws'));
  });

  it('refuses a malformed value', async () => {
    vi.stubEnv('VITE_API_URL', 'not a url');
    await expect(import('./env')).rejects.toThrow('VITE_API_URL must be a valid URL');
  });
});
