import type { Schedule, ScheduleGroup, ScheduleItem } from '../types/schedule';
import { WebSocketService } from '../utils/WebSocketService';
import './ScheduleDay';
import './EventCard';

/**
 * Root component that loads schedule and creates day/event structure
 */
export class EventScheduler extends HTMLElement {
  connectedCallback() {
    this.loadSchedule();
  }

  private async loadSchedule(): Promise<void> {
    try {
      const response = await fetch('/src/public/schedule.json');
      if (!response.ok) {
        throw new Error(`Failed to load schedule: ${response.statusText}`);
      }

      const schedule: Schedule = await response.json();
      this.render(schedule);

      // Initialize WebSocket service
      WebSocketService.getInstance();
    } catch (error) {
      console.error('[EventScheduler] Error loading schedule:', error);
      this.innerHTML = '<div class="error">Failed to load schedule. Please refresh the page.</div>';
    }
  }

  private render(schedule: Schedule): void {
    this.innerHTML = '';

    schedule.forEach(group => {
      const scheduleDay = this.createScheduleDay(group);
      this.appendChild(scheduleDay);
    });
  }

  private createScheduleDay(group: ScheduleGroup): HTMLElement {
    const scheduleDayEl = document.createElement('schedule-day');
    scheduleDayEl.setAttribute('day-name', group.name);

    group.items.forEach(item => {
      const eventCard = this.createEventCard(item, group.name);
      scheduleDayEl.appendChild(eventCard);
    });

    return scheduleDayEl;
  }

  private createEventCard(item: ScheduleItem, dayName: string): HTMLElement {
    const eventCardEl = document.createElement('event-card');
    eventCardEl.setAttribute('event-data', JSON.stringify(item));
    eventCardEl.setAttribute('day-name', dayName);
    return eventCardEl;
  }
}

// Register the custom element
customElements.define('event-scheduler', EventScheduler);
