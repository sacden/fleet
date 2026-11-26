import { useState } from "react";
import { mockVessels } from "../data/mockVessels";
import FleetMap from "../components/FleetMap/FleetMap";

export default function FleetMapPage() {
  const [selectedVesselId, setSelectedVesselId] = useState(mockVessels[0].id);

  const selectedVessel = mockVessels.find((vessel) => vessel.id === selectedVesselId)!;

  return (
    <main style={{ padding: "30px", background: "#f8fafe", minHeight: "100vh" }}>
      <h1>Fleet Map</h1>
      <p>Live positions and routes across your fleet</p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 300px",
          gap: "20px",
          marginTop: "25px",
        }}
      >
        <div
          style={{
            height: "600px",
            borderRadius: "10px",
            overflow: "hidden",
            border: "1px solid #e1e9f2",
          }}
        >
          <FleetMap vessels={mockVessels} selectedVesselId={selectedVesselId} onSelectVessel={setSelectedVesselId} />
        </div>

        <section
          style={{
            background: "white",
            border: "1px solid #e1e9f2",
            borderRadius: "10px",
            padding: "20px",
          }}
        >
          <h2>Vessels</h2>

          {mockVessels.map((vessel) => {
            const latest = vessel.telemetry[vessel.telemetry.length - 1];

            return (
              <div
                key={vessel.id}
                onClick={() => setSelectedVesselId(vessel.id)}
                style={{
                  padding: "15px",
                  borderBottom: "1px solid #edf1f6",
                  cursor: "pointer",
                  background: selectedVesselId === vessel.id ? "#eaf1fb" : "white",
                  borderRadius: "8px",
                }}
              >
                <strong>{vessel.name}</strong>
                <p style={{ margin: "6px 0", color: "#60718a" }}>
                  {vessel.status} · {latest.speed.toFixed(1)} kn
                </p>
              </div>
            );
          })}

          <h3 style={{ marginTop: "25px" }}>Selected vessel</h3>
          <strong>{selectedVessel.name}</strong>
          <p>{selectedVessel.type}</p>
        </section>
      </div>
    </main>
  );
}
