import { APP_CONFIG } from '@configs';
import { API } from '@configs/apiEndpoints';

import { useWebSocket, type UseWebSocketReturn } from './useWebSocket';
import type { WsMessage } from './websocket.types';

/**
 * useUserEvents — live updates for the signed-in user.
 *
 * Receives what the backend sends with `send_user_event(user_id, "<event>", {...})`
 * as `{ type: "<event>", data: {...} }`. Connects while a user is signed in.
 *
 * @example
 * useUserEvents(event => {
 *   if (event.type === 'order.updated') {
 *     void queryClient.invalidateQueries({ queryKey: ['orders'] });
 *   }
 * });
 */
export function useUserEvents(onEvent: (event: WsMessage) => void): UseWebSocketReturn {
  return useWebSocket({ url: `${APP_CONFIG.wsUrl}${API.ws.userEvents}`, onMessage: onEvent });
}
