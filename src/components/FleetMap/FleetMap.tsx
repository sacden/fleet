import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import type { Vessel } from "../../types/vessel";

import "maplibre-gl/dist/maplibre-gl.css";
import "./FleetMap.css";

// Configure the MapLibre worker before creating the map.
setWorkerUrl(workerUrl);

interface FleetMapProps {
  vessels: Vessel[];
  selectedVesselId: string;
  onSelectVessel: (id: string) => void;
}

const vesselColors: Record<string, string> = {
  "vessel-001": "#173c70",
  "vessel-002": "#15965b",
  "vessel-003": "#d88a08",
};

export default function FleetMap({ vessels, selectedVesselId, onSelectVessel }: FleetMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const onSelectRef = useRef(onSelectVessel);
  const vesselsRef = useRef(vessels);
  const selectedVesselIdRef = useRef(selectedVesselId);

  useEffect(() => {
    onSelectRef.current = onSelectVessel;
    vesselsRef.current = vessels;
    selectedVesselIdRef.current = selectedVesselId;
  }, [onSelectVessel, vessels, selectedVesselId]);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [-19.0, 64.9],
      zoom: 5.5,
    });

    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl(), "top-right");

    const updateMapData = () => {
      const currentVessels = vesselsRef.current;

      const vesselGeoJson = {
        type: "FeatureCollection" as const,
        features: currentVessels.map((vessel) => {
          const latest = vessel.telemetry[vessel.telemetry.length - 1];

          return {
            type: "Feature" as const,
            properties: {
              id: vessel.id,
              name: vessel.name,
              color: vesselColors[vessel.id] ?? "#173c70",
              selected: vessel.id === selectedVesselIdRef.current,
            },
            geometry: {
              type: "Point" as const,
              coordinates: [latest.longitude, latest.latitude],
            },
          };
        }),
      };

      const routeGeoJson = {
        type: "FeatureCollection" as const,
        features: currentVessels.map((vessel) => ({
          type: "Feature" as const,
          properties: {
            id: vessel.id,
            color: vesselColors[vessel.id] ?? "#173c70",
          },
          geometry: {
            type: "LineString" as const,
            coordinates: vessel.telemetry.map((point) => [point.longitude, point.latitude]),
          },
        })),
      };

      map.addSource("vessels", {
        type: "geojson",
        data: vesselGeoJson,
      });

      map.addSource("routes", {
        type: "geojson",
        data: routeGeoJson,
      });

      map.addLayer({
        id: "vessel-routes",
        type: "line",
        source: "routes",
        paint: {
          "line-color": ["get", "color"],
          "line-width": 2.5,
          "line-opacity": 0.75,
          "line-dasharray": [2, 2],
        },
      });

      map.addLayer({
        id: "vessel-circles",
        type: "circle",
        source: "vessels",
        paint: {
          "circle-radius": ["case", ["boolean", ["get", "selected"], false], 10, 7],
          "circle-color": ["get", "color"],
          "circle-stroke-width": 3,
          "circle-stroke-color": "#ffffff",
        },
      });

      map.addLayer({
        id: "vessel-labels",
        type: "symbol",
        source: "vessels",
        layout: {
          "text-field": ["get", "name"],
          "text-size": 11,
          "text-offset": [0, 1.6],
          "text-anchor": "top",
          "text-allow-overlap": true,
        },
        paint: {
          "text-color": "#0f1a2f",
          "text-halo-color": "#ffffff",
          "text-halo-width": 2,
        },
      });

      map.on("click", "vessel-circles", (event) => {
        const id = event.features?.[0]?.properties?.id;

        if (id) {
          onSelectRef.current(String(id));
        }
      });

      map.on("mouseenter", "vessel-circles", () => {
        map.getCanvas().style.cursor = "pointer";
      });

      map.on("mouseleave", "vessel-circles", () => {
        map.getCanvas().style.cursor = "";
      });
    };

    map.on("load", updateMapData);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !map.isStyleLoaded()) return;

    const vesselSource = map.getSource("vessels") as maplibregl.GeoJSONSource | undefined;

    if (!vesselSource) return;

    const vesselGeoJson = {
      type: "FeatureCollection" as const,
      features: vessels.map((vessel) => {
        const latest = vessel.telemetry[vessel.telemetry.length - 1];

        return {
          type: "Feature" as const,
          properties: {
            id: vessel.id,
            name: vessel.name,
            color: vesselColors[vessel.id] ?? "#173c70",
            selected: vessel.id === selectedVesselId,
          },
          geometry: {
            type: "Point" as const,
            coordinates: [latest.longitude, latest.latitude],
          },
        };
      }),
    };

    vesselSource.setData(vesselGeoJson);
  }, [vessels, selectedVesselId]);

  return <div className="fleet-map" ref={mapContainer} />;
}
