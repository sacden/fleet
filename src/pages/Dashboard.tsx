import { Activity, Anchor, Bell, LayoutDashboard, Map, Settings, Ship, AlertTriangle, Pause, Gauge, Fuel, Thermometer, Waves } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

import { mockVessels } from "../data/mockVessels";
import "./Dashboard.css";
import FleetMap from "../components/FleetMap/FleetMap";
import { useState } from "react";

export default function Dashboard() {
  const [selectedVesselId, setSelectedVesselId] = useState(mockVessels[0].id);

  const selectedVessel = mockVessels.find((vessel) => vessel.id === selectedVesselId)!;

  const latestTelemetry = selectedVessel.telemetry[selectedVessel.telemetry.length - 1];

  const averageSpeed = selectedVessel.telemetry.reduce((sum, point) => sum + point.speed, 0) / selectedVessel.telemetry.length;

  const activeVessels = mockVessels.filter((vessel) => vessel.status === "active").length;

  const idleVessels = mockVessels.filter((vessel) => vessel.status === "idle").length;

  const chartData = selectedVessel.telemetry.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    speed: point.speed,
    rpm: point.engineRpm,
  }));
  const alerts = mockVessels.flatMap((vessel) => {
    const latest = vessel.telemetry[vessel.telemetry.length - 1];

    const vesselAlerts = [];

    if (latest.engineTemperature > 85) {
      vesselAlerts.push({
        id: `${vessel.id}-temperature`,
        title: "Engine temperature elevated",
        vessel: vessel.name,
        severity: "Medium",
        time: new Date(latest.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    }

    if (Math.abs(latest.roll) > 1.5) {
      vesselAlerts.push({
        id: `${vessel.id}-roll`,
        title: "High roll detected",
        vessel: vessel.name,
        severity: "Medium",
        time: new Date(latest.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    }

    return vesselAlerts;
  });

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <Anchor size={30} />
          <span>
            FLEET
            <br />
            INTELLIGENCE
          </span>
        </div>

        <nav className="navigation">
          <a className="nav-item active" href="#">
            <LayoutDashboard size={20} />
            Overview
          </a>

          <a className="nav-item" href="#">
            <Map size={20} />
            Fleet Map
          </a>

          <a className="nav-item" href="#">
            <Ship size={20} />
            Vessels
          </a>

          <a className="nav-item" href="#">
            <Bell size={20} />
            Alerts
            <span className="nav-badge">{alerts.length}</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <a className="nav-item" href="#">
            <Settings size={20} />
            Settings
          </a>

          <div className="profile">
            <div className="avatar">JD</div>
            <span>Fleet Operator</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <div>
            <div className="breadcrumb">Fleet / Overview</div>
            <h1>Fleet Overview</h1>
            <p>Live operational view across your fleet</p>
          </div>

          <div className="time-filter">Last 4 hours ▾</div>
        </header>

        <section className="metrics-grid">
          <MetricCard icon={<Ship />} label="Vessels tracked" value={mockVessels.length.toString().padStart(2, "0")} color="blue" />

          <MetricCard icon={<Activity />} label="Underway" value={activeVessels.toString().padStart(2, "0")} color="green" />

          <MetricCard icon={<Pause />} label="Idle" value={idleVessels.toString().padStart(2, "0")} color="gray" />

          <MetricCard icon={<Activity />} label={`Avg. speed — ${selectedVessel.name}`} value={`${averageSpeed.toFixed(1)} kn`} color="blue" />
        </section>

        <section className="top-grid">
          <div className="panel map-panel">
            <PanelTitle icon={<Map />} title="Fleet position" />

            <div className="map-container">
              <FleetMap vessels={mockVessels} selectedVesselId={selectedVesselId} onSelectVessel={setSelectedVesselId} />
            </div>
          </div>

          <div className="panel status-panel">
            <PanelTitle icon={<Activity />} title={`Fleet performance — ${selectedVessel.name}`} />

            <div className="vessel-list">
              {mockVessels.map((vessel) => {
                const latest = vessel.telemetry[vessel.telemetry.length - 1];

                return (
                  <div className={`vessel-row ${selectedVesselId === vessel.id ? "selected" : ""}`} key={vessel.id} onClick={() => setSelectedVesselId(vessel.id)}>
                    <div className="vessel-icon">
                      <Ship size={25} />
                    </div>

                    <div className="vessel-info">
                      <strong>{vessel.name}</strong>
                      <span>{vessel.type}</span>
                    </div>

                    <div className="vessel-speed">{latest.speed.toFixed(1)} kn</div>

                    <div className={`status ${vessel.status}`}>
                      <span />
                      {vessel.status === "active" ? "Underway" : vessel.status}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bottom-grid">
          <div className="panel performance-panel">
            <PanelTitle icon={<Activity />} title="Fleet performance" />

            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 15, right: 15, left: 0, bottom: 5 }}>
                  <CartesianGrid stroke="#e8edf4" strokeDasharray="3 3" />

                  <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 11 }} minTickGap={35} />

                  <YAxis
                    yAxisId="speed"
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    label={{
                      value: "Speed (kn)",
                      angle: -90,
                      position: "insideLeft",
                      fill: "#64748b",
                      fontSize: 11,
                    }}
                  />

                  <YAxis yAxisId="rpm" orientation="right" tick={{ fill: "#64748b", fontSize: 11 }} />

                  <Tooltip />
                  <Legend />

                  <Line yAxisId="speed" type="monotone" dataKey="speed" name="Speed (kn)" stroke="#123b70" strokeWidth={2.5} dot={false} />

                  <Line yAxisId="rpm" type="monotone" dataKey="rpm" name="Engine RPM" stroke="#55a9f5" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="panel alerts-panel">
            <PanelTitle icon={<Bell />} title="Recent alerts" />

            {alerts.map((alert) => (
              <div className="alert-row" key={alert.id}>
                <AlertTriangle className="alert-icon" size={21} />

                <div className="alert-info">
                  <strong>{alert.title}</strong>
                  <span>{alert.vessel}</span>
                </div>

                <span className="alert-time">{alert.time}</span>
                <span className="severity">{alert.severity}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="panel telemetry-panel">
          <PanelTitle icon={<Gauge />} title={`Vessel Telemetry — ${selectedVessel.name}`} />

          <div className="telemetry-grid">
            <TelemetryCard icon={<Activity />} label="Speed" value={latestTelemetry.speed.toFixed(1)} unit="kn" />

            <TelemetryCard icon={<Gauge />} label="Engine RPM" value={latestTelemetry.engineRpm.toString()} unit="rpm" />

            <TelemetryCard icon={<Fuel />} label="Fuel consumption" value={latestTelemetry.fuelConsumption.toFixed(1)} unit="L/h" />

            <TelemetryCard icon={<Thermometer />} label="Engine temperature" value={latestTelemetry.engineTemperature.toFixed(1)} unit="°C" />

            <TelemetryCard icon={<Waves />} label="Roll" value={latestTelemetry.roll.toFixed(1)} unit="°" />

            <TelemetryCard icon={<Waves />} label="Pitch" value={latestTelemetry.pitch.toFixed(1)} unit="°" />
          </div>
        </section>
        <footer className="dashboard-footer">Fleet Intelligence · Demo environment · Synthetic data</footer>
      </main>
    </div>
  );
}

function MetricCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className={`metric-card ${color}`}>
      <div className="metric-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function PanelTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="panel-title">
      {icon}
      <h2>{title}</h2>
    </div>
  );
}

function TelemetryCard({ icon, label, value, unit }: { icon: React.ReactNode; label: string; value: string; unit: string }) {
  return (
    <div className="telemetry-card">
      <div className="telemetry-icon">{icon}</div>

      <div className="telemetry-info">
        <span>{label}</span>
        <strong>
          {value} <small>{unit}</small>
        </strong>
      </div>
    </div>
  );
}
