import type { ScheduleItem } from '../types/schedule';
import type { LowerThirdMessage } from '../types/message';
import '../types/events';
import { EventCoordinator } from '../utils/EventCoordinator';
import { WebSocketService } from '../utils/WebSocketService';

/**
 * Custom element for individual event card with three interaction modes
 */
export class EventCard extends HTMLElement {
  private intervalId: number | null = null;
  private activeMode: 'coming-up' | 'now' | null = null;
  private eventId: string = '';
  private eventData: ScheduleItem | null = null;
  private dayName: string = '';
  private boundDeactivateHandler: ((event: CustomEvent) => void) | null = null;

  static get observedAttributes() {
    return ['event-data', 'day-name'];
  }

  connectedCallback() {
    this.render();
    this.boundDeactivateHandler = this.handleDeactivate.bind(this);
    window.addEventListener('event:deactivate', this.boundDeactivateHandler as EventListener);
  }

  disconnectedCallback() {
    this.clearInterval();
    if (this.boundDeactivateHandler) {
      window.removeEventListener('event:deactivate', this.boundDeactivateHandler as EventListener);
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (oldValue === newValue) return;

    if (name === 'event-data' && newValue) {
      try {
        this.eventData = JSON.parse(newValue);
        this.updateEventId();
      } catch (e) {
        console.error('[EventCard] Failed to parse event-data:', e);
      }
    } else if (name === 'day-name' && newValue) {
      this.dayName = newValue;
      this.updateEventId();
    }

    if (this.isConnected) {
      this.render();
    }
  }

  private updateEventId() {
    if (this.eventData && this.dayName) {
      this.eventId = `${this.dayName}-${this.eventData.time}`.replace(/\s+/g, '-').toLowerCase();
    }
  }

  private render() {
    if (!this.eventData) return;

    const isActive = this.activeMode !== null;
    const activeClass = isActive ? 'active' : '';

    this.innerHTML = `
      <div class="event-card-content ${activeClass}">
        <div class="event-time">${this.eventData.time}</div>
        <div class="event-title">${this.eventData.title}</div>
        ${this.eventData.speakers ? `<div class="event-speakers">${this.eventData.speakers.join(', ')}</div>` : ''}
        <div class="event-controls">
          <button class="event-button coming-up-btn ${this.activeMode === 'coming-up' ? 'active' : ''}" data-mode="coming-up">
            Coming up
          </button>
          <button class="event-button now-btn ${this.activeMode === 'now' ? 'active' : ''}" data-mode="now">
            Now
          </button>
          <button class="event-button now-cue-btn" data-mode="now-cue">
            Now cue
          </button>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  private attachEventListeners() {
    const buttons = this.querySelectorAll('.event-button');
    buttons.forEach(button => {
      button.addEventListener('click', (e) => {
        const mode = (e.target as HTMLElement).getAttribute('data-mode');
        if (mode === 'coming-up') {
          this.handleComingUpClick();
        } else if (mode === 'now') {
          this.handleNowClick();
        } else if (mode === 'now-cue') {
          this.handleNowCueClick();
        }
      });
    });
  }

  private handleComingUpClick() {
    if (this.activeMode === 'coming-up') {
      // Toggle off
      this.deactivate();
    } else {
      // Activate coming-up mode
      this.activate('coming-up');
    }
  }

  private handleNowClick() {
    if (this.activeMode === 'now') {
      // Toggle off
      this.deactivate();
    } else {
      // Activate now mode
      this.activate('now');
    }
  }

  private handleNowCueClick() {
    // Momentary - just send once
    this.sendMessage('Now', 5); // 5 second timeout
  }

  private activate(mode: 'coming-up' | 'now') {
    const coordinator = EventCoordinator.getInstance();
    coordinator.setActive(this.eventId, mode);

    this.activeMode = mode;

    if (mode === 'now') {
      this.startNowInterval();
    } else if (mode === 'coming-up') {
      this.sendMessage('Coming up', 999999); // Persistent
    }

    this.updateUI();
  }

  private deactivate() {
    this.clearInterval();
    this.activeMode = null;

    const coordinator = EventCoordinator.getInstance();
    coordinator.clearActive(this.eventId);

    this.updateUI();
  }

  private handleDeactivate(event: CustomEvent) {
    if (event.detail.eventId === this.eventId) {
      this.deactivate();
    }
  }

  private startNowInterval() {
    this.sendMessage('Now', 600); // 10 minutes
    this.intervalId = window.setInterval(() => {
      this.sendMessage('Now', 600);
    }, 10 * 60 * 1000); // 10 minutes in milliseconds
  }

  private clearInterval() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private sendMessage(prefix: 'Coming up' | 'Now', timeout: number) {
    if (!this.eventData) return;

    const message: LowerThirdMessage = {
      firstLine: `${prefix}: ${this.eventData.title}`,
      secondLine: this.eventData.speakers ? this.eventData.speakers.join(', ') : undefined,
      timeout
    };

    const ws = WebSocketService.getInstance();
    ws.send(message);
  }

  private updateUI() {
    this.render();
  }
}

// Register the custom element
customElements.define('event-card', EventCard);
