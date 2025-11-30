export interface LowerThirdMessage {
  action: 'show' | 'clear';
  firstLine?: string;
  secondLine?: string;
  timeout?: number;
}
