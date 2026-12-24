// ---------------------------------------------------------------------------
// WebSocket message types
// ---------------------------------------------------------------------------

/**
 * A message from the server. nimoh_base sends `{ type, data }`, and errors as
 * `{ type: 'error', message }`. A consumer of your own can add other fields.
 *
 * Narrow it to a type of your own where you handle it:
 *
 * ```ts
 * if (event.type === 'order.updated') updateOrder(event.data as Order);
 * ```
 */
export interface WsMessage {
  type: string;
  data?: unknown;
  [field: string]: unknown;
}

// ---------------------------------------------------------------------------
// WebSocket configuration types
// ---------------------------------------------------------------------------

/**
 * Application-specific close codes returned by the Django Channels backend.
 *
 * Standard close codes (1000, 1001, etc.) are defined by RFC 6455.
 * Application codes occupy the 4000–4999 range.
 */
export const WS_CLOSE_CODES = {
  /** The JWT was missing, expired, or invalid. */
  NOT_AUTHENTICATED: 4401,
  /** The origin is not trusted, or the user lacks permission. */
  FORBIDDEN: 4403,
  /** The requested resource does not exist. */
  NOT_FOUND: 4404,
} as const;

export type WsCloseCode = (typeof WS_CLOSE_CODES)[keyof typeof WS_CLOSE_CODES];

/**
 * Options for creating a WebSocket connection via `createWebSocket()`.
 */
export interface WebSocketOptions {
  /** Full WebSocket URL (ws:// or wss://). */
  url: string;
  /**
   * JWT access token, or a function that returns the current one. With a function
   * a reconnect uses the latest token instead of one that may have expired.
   */
  token: string | (() => string | null);
  /** Handler invoked for every parsed message from the server. */
  onMessage: (data: WsMessage) => void;
  /** Handler for WebSocket error events. */
  onError?: (event: Event) => void;
  /** Handler for WebSocket close events. */
  onClose?: (event: CloseEvent) => void;
  /** Handler invoked when the connection is (re-)established and signed in. */
  onOpen?: () => void;
  /** Enable auto-reconnect on transient failures. Default `true`. */
  reconnect?: boolean;
  /** Maximum reconnection attempts before giving up. Default `5`. */
  maxRetries?: number;
  /** Base delay in ms for exponential backoff. Default `1000`. */
  baseDelay?: number;
}

/**
 * Handle returned by `createWebSocket()` — allows sending messages
 * and controlling the connection lifecycle.
 */
export interface WebSocketHandle {
  /** Send a JSON-serialisable payload. Ignored until the connection is signed in. */
  send: (data: unknown) => void;
  /** Gracefully close the connection. Disables auto-reconnect. */
  close: (code?: number, reason?: string) => void;
  /** Current connection state. */
  readyState: () => number;
}
