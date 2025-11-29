import type { LowerThirdMessage } from '../types/message';

/**
 * Singleton WebSocket service for sending messages to the display
 */
export class WebSocketService {
  private static instance: WebSocketService;
  private ws: WebSocket;

  private constructor() {
    this.ws = new WebSocket('ws://localhost:5173/ws');
    this.setupEventHandlers();
  }

  static getInstance(): WebSocketService {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService();
    }
    return WebSocketService.instance;
  }

  private setupEventHandlers(): void {
    this.ws.onopen = () => {
      console.log('[WebSocketService] Connected to server');
    };

    this.ws.onerror = (error) => {
      console.error('[WebSocketService] Error:', error);
    };

    this.ws.onclose = () => {
      console.log('[WebSocketService] Connection closed');
    };
  }

  send(message: LowerThirdMessage): void {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
      console.log('[WebSocketService] Sent message:', message);
    } else {
      console.warn('[WebSocketService] WebSocket not ready, state:', this.ws.readyState);
    }
  }

  getReadyState(): number {
    return this.ws.readyState;
  }
}
