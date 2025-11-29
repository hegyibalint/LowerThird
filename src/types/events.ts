/**
 * Custom event type definitions for event coordination
 */

export interface DeactivateEventDetail {
  eventId: string;
}

export interface ActivateEventDetail {
  eventId: string;
  mode: 'coming-up' | 'now';
}

// Extend WindowEventMap for TypeScript type safety
declare global {
  interface WindowEventMap {
    'event:deactivate': CustomEvent<DeactivateEventDetail>;
    'event:activate': CustomEvent<ActivateEventDetail>;
  }
}
