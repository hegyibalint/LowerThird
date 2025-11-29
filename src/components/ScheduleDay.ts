/**
 * Custom element for grouping events by day
 */
export class ScheduleDay extends HTMLElement {
  static get observedAttributes() {
    return ['day-name'];
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (oldValue === newValue) return;
    if (this.isConnected) {
      this.render();
    }
  }

  private render() {
    const dayName = this.getAttribute('day-name') || '';

    // Create container structure
    const container = document.createElement('div');
    container.className = 'schedule-day-container';

    // Add day header
    const header = document.createElement('div');
    header.className = 'day-header';
    header.textContent = dayName;
    container.appendChild(header);

    // Create events container
    const eventsContainer = document.createElement('div');
    eventsContainer.className = 'events-container';

    // Move all existing children (event-card elements) into the events container
    while (this.firstChild) {
      eventsContainer.appendChild(this.firstChild);
    }

    container.appendChild(eventsContainer);
    this.appendChild(container);
  }
}

// Register the custom element
customElements.define('schedule-day', ScheduleDay);
