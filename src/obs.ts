import './styles/obs.scss';
import type { LowerThirdMessage } from './types/message';

const container = document.getElementById('container') as HTMLDivElement;
const ws = new WebSocket('ws://localhost:5173/ws');

ws.onmessage = (event) => {
  const message: LowerThirdMessage = JSON.parse(event.data);
  console.log('Received:', message);

  // Show the lower third
  container.classList.add('visible');

  // Auto-hide after timeout
  setTimeout(() => {
    container.classList.remove('visible');
  }, message.timeout * 1000);
};

ws.onopen = () => console.log('Connected');
ws.onerror = (error) => console.error('Error:', error);
