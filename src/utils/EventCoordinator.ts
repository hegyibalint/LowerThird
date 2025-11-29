/**
 * Singleton coordinator for managing mutual exclusivity across event cards
 */
export class EventCoordinator {
  private static instance: EventCoordinator;
  private activeEventId: string | null = null;
  private activeMode: 'coming-up' | 'now' | null = null;

  private constructor() {
    // Private constructor for singleton pattern
  }

  static getInstance(): EventCoordinator {
    if (!EventCoordinator.instance) {
      EventCoordinator.instance = new EventCoordinator();
    }
    return EventCoordinator.instance;
  }

  /**
   * Set an event as active. Automatically deactivates previous event if different.
   */
  setActive(eventId: string, mode: 'coming-up' | 'now'): void {
    if (this.activeEventId && this.activeEventId !== eventId) {
      // Deactivate previous event
      console.log('[EventCoordinator] Deactivating:', this.activeEventId);
      this.dispatchDeactivate(this.activeEventId);
    }

    this.activeEventId = eventId;
    this.activeMode = mode;
    console.log('[EventCoordinator] Activated:', eventId, 'mode:', mode);
  }

  /**
   * Clear active state for a specific event
   */
  clearActive(eventId: string): void {
    if (this.activeEventId === eventId) {
      console.log('[EventCoordinator] Clearing active:', eventId);
      this.activeEventId = null;
      this.activeMode = null;
    }
  }

  /**
   * Check if a specific event is currently active
   */
  isActive(eventId: string): boolean {
    return this.activeEventId === eventId;
  }

  /**
   * Get currently active event ID
   */
  getActiveEventId(): string | null {
    return this.activeEventId;
  }

  /**
   * Dispatch deactivation event for specific event
   */
  private dispatchDeactivate(eventId: string): void {
    window.dispatchEvent(new CustomEvent('event:deactivate', {
      detail: { eventId }
    }));
  }
}
