export interface LowerThirdMessage {
  firstLine: string;
  secondLine?: string;
  timeout: number;
}

// Extended type for control panel internal use
export interface ExtendedLowerThirdMessage extends LowerThirdMessage {
  messageType?: 'coming-up' | 'now' | 'now-cue';
  eventId?: string;
}
