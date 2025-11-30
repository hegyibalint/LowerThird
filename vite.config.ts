import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { WebSocketServer } from 'ws';

function websocketPlugin() {
	return {
		name: 'websocket-server',
		configureServer(server: any) {
			const wss = new WebSocketServer({ noServer: true });

			server.httpServer?.on('upgrade', (request: any, socket: any, head: any) => {
				if (request.url === '/ws') {
					wss.handleUpgrade(request, socket, head, (ws) => {
						wss.emit('connection', ws, request);
					});
				}
			});

			wss.on('connection', (ws) => {
				console.log('🔌 WebSocket client connected');

				ws.on('message', (data) => {
					const message = data.toString();
					console.log('📨 Received:', message);

					// CRITICAL: Broadcast to all clients
					wss.clients.forEach((client) => {
						if (client.readyState === 1) { // WebSocket.OPEN
							client.send(message);
						}
					});
				});

				ws.on('close', () => {
					console.log('🔌 WebSocket client disconnected');
				});

				ws.on('error', (error) => {
					console.error('❌ WebSocket error:', error);
				});
			});

			console.log('✅ WebSocket server running on ws://localhost:5173/ws');
		}
	};
}

export default defineConfig({
	plugins: [sveltekit(), websocketPlugin()],
	server: {
		port: 5173,
		strictPort: true
	}
});
