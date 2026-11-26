import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import type { Vessel } from "../../types/vessel";
import "maplibre-gl/dist/maplibre-gl.css";
import "./FleetMap.css";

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

  useEffect(() => {
    onSelectRef.current = onSelectVessel;
  }, [onSelectVessel]);

  // Create the map once
  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [-22.1, 64.15],
      zoom: 8,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Add routes and vessel markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const addVesselLayers = () => {
      const features = vessels.map((vessel) => ({
        type: "Feature" as const,
        properties: {
          id: vessel.id,
          name: vessel.name,
          color: vesselColors[vessel.id] ?? "#173c70",
          selected: vessel.id === selectedVesselId,
        },
        geometry: {
          type: "Point" as const,
          coordinates: [vessel.telemetry[vessel.telemetry.length - 1].longitude, vessel.telemetry[vessel.telemetry.length - 1].latitude],
        },
      }));

      const routes = vessels.map((vessel) => ({
        type: "Feature" as const,
        properties: {
          id: vessel.id,
          color: vesselColors[vessel.id] ?? "#173c70",
        },
        geometry: {
          type: "LineString" as const,
          coordinates: vessel.telemetry.map((point) => [point.longitude, point.latitude]),
        },
      }));

      const vesselGeoJson = {
        type: "FeatureCollection" as const,
        features,
      };

      const routeGeoJson = {
        type: "FeatureCollection" as const,
        features: routes,
      };

      if (!map.getSource("vessels")) {
        map.addSource("vessels", {
          type: "geojson",
          data: vesselGeoJson,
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
      } else {
        (map.getSource("vessels") as maplibregl.GeoJSONSource).setData(vesselGeoJson);

        (map.getSource("routes") as maplibregl.GeoJSONSource).setData(routeGeoJson);
      }
    };

    if (map.isStyleLoaded()) {
      addVesselLayers();
    } else {
      map.once("load", addVesselLayers);
    }
  }, [vessels, selectedVesselId]);

  return <div className="fleet-map" ref={mapContainer} />;
}
