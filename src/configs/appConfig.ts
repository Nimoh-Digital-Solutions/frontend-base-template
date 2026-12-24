import { env } from './env';

/**
 * APP_CONFIG
 *
 * Typed, validated application configuration sourced from environment variables.
 * All values flow through the Zod schema in env.ts — if a variable is present but
 * malformed, the app throws at startup before any network call is made.
 *
 * Add new env vars to env.ts first, then surface them here.
 */

/**
 * Converts an http(s) API URL to a ws(s) WebSocket URL. Without an API URL the
 * backend is behind the same address as the app itself.
 *
 * Example: toWsUrl('https://api.example.com') → 'wss://api.example.com'
 */
export function toWsUrl(apiUrl: string | undefined): string {
  const url = new URL(apiUrl ?? window.location.origin);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.toString().replace(/\/$/, '');
}

export const APP_CONFIG = {
  /** Base URL for API requests (validated as a URL in env.ts when present). */
  apiUrl: env.VITE_API_URL ?? '',

  /** Application display name — used in page titles, metadata, and PWA manifest. */
  appName: env.VITE_APP_TITLE ?? 'React Starter Kit',

  /**
   * WebSocket base URL.
   * Explicit VITE_WS_URL takes precedence; otherwise derived from VITE_API_URL
   * by swapping http→ws / https→wss, or from the address of the page.
   */
  wsUrl: env.VITE_WS_URL ?? toWsUrl(env.VITE_API_URL),

  /**
   * Feature flags (default off).
   * Add project-specific flags here, sourced from env.ts.
   *
   * Example:
   *   darkMode: env.VITE_FF_DARK_MODE === 'true',
   */
  features: {} as Record<string, boolean>,
};
