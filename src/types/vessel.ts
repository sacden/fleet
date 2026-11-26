export type VesselStatus = "active" | "idle" | "offline";

export interface VesselTelemetry {
  timestamp: string;
  latitude: number;
  longitude: number;
  speed: number;
  engineRpm: number;
  fuelConsumption: number;
  engineTemperature: number;
  roll: number;
  pitch: number;
}

export interface Vessel {
  id: string;
  name: string;
  type: string;
  status: VesselStatus;
  telemetry: VesselTelemetry[];
}
