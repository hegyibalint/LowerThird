import type { LowerThirdMessage } from '$lib/types/message';

class WebSocketService {
	private ws: WebSocket | null = null;

	connect() {
		if (this.ws) return;

		this.ws = new WebSocket('ws://localhost:5173/ws');

		this.ws.onopen = () => {
			console.log('[WebSocketService] Connected');
		};

		this.ws.onerror = (error) => {
			console.error('[WebSocketService] Error:', error);
		};

		this.ws.onclose = () => {
			console.log('[WebSocketService] Closed');
			this.ws = null;
		};
	}

	send(message: LowerThirdMessage) {
		if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
			console.warn('[WebSocketService] Not connected');
			return;
		}

		this.ws.send(JSON.stringify(message));
		console.log('[WebSocketService] Sent:', message);
	}

	disconnect() {
		if (this.ws) {
			this.ws.close();
			this.ws = null;
		}
	}
}

export const websocketService = new WebSocketService();
