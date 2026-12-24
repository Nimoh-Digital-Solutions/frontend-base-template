import { useCallback, useEffect, useRef, useState } from 'react';

import { useAuthStore } from '@features/auth/stores/authStore';

import { createWebSocket } from './websocket';
import type {
  WebSocketHandle,
  WebSocketOptions,
  WsMessage,
} from './websocket.types';
import { WS_CLOSE_CODES } from './websocket.types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UseWebSocketOptions {
  /** WebSocket URL (ws:// or wss://). The token is sent automatically. */
  url: string;
  /** Handler called for every parsed message. */
  onMessage?: (message: WsMessage) => void;
  /** Called when the connection opens. */
  onOpen?: () => void;
  /** Called when the connection closes. */
  onClose?: (event: CloseEvent) => void;
  /** Called on WebSocket errors. */
  onError?: (event: Event) => void;
  /** Enable auto-reconnect. Default `true`. */
  reconnect?: boolean;
  /** Maximum reconnection attempts. Default `5`. */
  maxRetries?: number;
  /** If `false`, the connection is not opened. Useful for conditional connections. */
  enabled?: boolean;
}

export interface UseWebSocketReturn {
  /** `true` when the socket is in the OPEN state. */
  isConnected: boolean;
  /** The most recent message received, or `null`. */
  lastMessage: WsMessage | null;
  /** Send a JSON payload to the server. No-op when disconnected. */
  send: (data: unknown) => void;
  /** Gracefully close the connection. */
  close: () => void;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * useWebSocket — React hook that manages a WebSocket connection lifecycle.
 *
 * - Connects on mount (when `enabled` is true) and disconnects on unmount.
 * - Connects when the user signs in and disconnects when they sign out.
 * - Reads the JWT from the auth store; gets a new one when the server refuses it.
 * - Supports `AbortSignal`-style cancellation via the `enabled` flag.
 *
 * @example
 * ```tsx
 * function ChatRoom({ roomId }: { roomId: string }) {
 *   const { isConnected } = useWebSocket({
 *     url: `${APP_CONFIG.wsUrl}/ws/rooms/${roomId}/`,
 *     onMessage: (msg) => {
 *       if (msg.type === 'chat.message') appendMessage(msg.data as ChatMessage);
 *     },
 *   });
 *
 *   return <p>{isConnected ? 'Connected' : 'Connecting…'}</p>;
 * }
 * ```
 */
export function useWebSocket(options: UseWebSocketOptions): UseWebSocketReturn {
  const {
    url,
    onMessage,
    onOpen,
    onClose,
    onError,
    reconnect = true,
    maxRetries = 5,
    enabled = true,
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WsMessage | null>(null);

  // Refs to hold the latest callbacks so the WS factory doesn't capture stale closures
  const onMessageRef = useRef(onMessage);
  const onOpenRef = useRef(onOpen);
  const onCloseRef = useRef(onClose);
  const onErrorRef = useRef(onError);
  onMessageRef.current = onMessage;
  onOpenRef.current = onOpen;
  onCloseRef.current = onClose;
  onErrorRef.current = onError;

  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const handleRef = useRef<WebSocketHandle | null>(null);

  // Stable send / close
  const send = useCallback((data: unknown) => {
    handleRef.current?.send(data);
  }, []);

  const close = useCallback(() => {
    handleRef.current?.close();
  }, []);

  useEffect(() => {
    if (!enabled || !url || !isAuthenticated) return;

    let disposed = false;
    // One new token per connection: a server that refuses that one as well would
    // otherwise be asked forever
    let mayRefresh = true;

    const wsOptions: WebSocketOptions = {
      url,
      token: () => useAuthStore.getState().accessToken,
      reconnect,
      maxRetries,
      onMessage(message) {
        if (disposed) return;
        setLastMessage(message);
        onMessageRef.current?.(message);
      },
      onOpen() {
        if (disposed) return;
        mayRefresh = true;
        setIsConnected(true);
        onOpenRef.current?.();
      },
      onClose(event) {
        if (disposed) return;
        setIsConnected(false);
        onCloseRef.current?.(event);

        if (event.code === WS_CLOSE_CODES.NOT_AUTHENTICATED && mayRefresh) {
          mayRefresh = false;
          void useAuthStore
            .getState()
            .refreshToken()
            .then((success) => {
              if (success && !disposed) handleRef.current = createWebSocket(wsOptions);
            });
        }
      },
      onError(event) {
        if (disposed) return;
        onErrorRef.current?.(event);
      },
    };

    handleRef.current = createWebSocket(wsOptions);

    return () => {
      disposed = true;
      handleRef.current?.close();
      handleRef.current = null;
      setIsConnected(false);
    };
    // Reconnect when URL changes — callers should memoise or keep url stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, enabled, isAuthenticated]);

  return { isConnected, lastMessage, send, close };
}
