import type { Vessel, VesselTelemetry } from "../types/vessel";

function generateTelemetry(startLat: number, startLng: number, points: number, baseSpeed: number): VesselTelemetry[] {
  const telemetry: VesselTelemetry[] = [];

  for (let i = 0; i < points; i++) {
    const timestamp = new Date(Date.now() - (points - i) * 5 * 60 * 1000).toISOString();

    const speed = Math.max(0, baseSpeed + Math.sin(i / 5) * 2 + Math.random() * 1.5);

    telemetry.push({
      timestamp,
      latitude: startLat + i * 0.002,
      longitude: startLng + i * 0.004,
      speed: Number(speed.toFixed(2)),
      engineRpm: Math.round(900 + speed * 45 + Math.random() * 80),
      fuelConsumption: Number((speed * 12 + Math.random() * 5).toFixed(2)),
      engineTemperature: Number((78 + Math.random() * 12).toFixed(1)),
      roll: Number((Math.random() * 4 - 2).toFixed(2)),
      pitch: Number((Math.random() * 3 - 1.5).toFixed(2)),
    });
  }

  return telemetry;
}

export const mockVessels: Vessel[] = [
  {
    id: "vessel-001",
    name: "Arctic Explorer",
    type: "Research Vessel",
    status: "active",
    telemetry: generateTelemetry(64.15, -21.95, 48, 12),
  },
  {
    id: "vessel-002",
    name: "Nordic Voyager",
    type: "Cargo Vessel",
    status: "active",
    telemetry: generateTelemetry(63.95, -22.45, 48, 9),
  },
  {
    id: "vessel-003",
    name: "Atlantic Pioneer",
    type: "Supply Vessel",
    status: "idle",
    telemetry: generateTelemetry(64.25, -22.15, 48, 0),
  },
];
