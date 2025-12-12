export interface CustomWindow extends globalThis.Window {
  Hands: any;
  Camera: any;
  drawConnectors: any;
  drawLandmarks: any;
  HAND_CONNECTIONS: any;
  aistudio?: {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  };
}

export enum HandState {
  DISPERSED = 'DISPERSED',
  CONVERGED = 'CONVERGED', // Fist
}

export interface Particle {
  x: number;
  y: number;
  tx: number; // target x
  ty: number; // target y
  vx: number;
  vy: number;
  size: number;
  baseSize: number;
  pulseOffset: number;
  color: string;
  speed: number;
}