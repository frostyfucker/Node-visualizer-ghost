export interface BountyParticle {
  id: number;
  position: [number, number, number];
}

export interface CommitPulse {
  id: number;
}

export interface DataPacketProps {
    curvePoints: [number, number, number][];
    color: string;
    speed: number;
}

export interface MachineStyle {
  color: string;
  emissive: string;
  opacity: number;
}

export interface AmbientParticle {
  id: number;
  position: [number, number, number];
  velocity: [number, number, number];
  size: number;
}
