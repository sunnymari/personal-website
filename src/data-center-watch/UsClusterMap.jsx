import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { FUEL_COLORS } from "./fuelColors.js";

const SIZE_RADIUS = {
  largest: 11,
  large: 9,
  medium: 7,
};

function plantsToGeoJSON(plants) {
  return {
    type: "FeatureCollection",
    features: (plants || []).map((p) => ({
      type: "Feature",
      properties: { name: p.name, utility: p.utility, fuel: p.fuel, source: p.source, mw: p.mw, state: p.state },
      geometry: { type: "Point", coordinates: [p.lng, p.lat] },
    })),
  };
}

function clustersToGeoJSON(clusters) {
  return {
    type: "FeatureCollection",
    features: clusters.map((c) => ({
      type: "Feature",
      properties: {
        name: c.name,
        note: c.note,
        size: c.size,
        radius: SIZE_RADIUS[c.size] ?? 7,
      },
      geometry: {
        type: "Point",
        coordinates: [c.lng, c.lat],
      },
    })),
  };
}

export default function UsClusterMap({
  clusters,
  markerColor = "#8FA876",
  hovered = null,
  onHoverChange,
  visible = true,
  plants = [],
  showPlants = false,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const onHoverRef = useRef(onHoverChange);
  const hoveredRef = useRef(hovered);
  const plantsRef = useRef({ plants, showPlants });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    onHoverRef.current = onHoverChange;
  }, [onHoverChange]);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    plantsRef.current = { plants, showPlants };
  }, [plants, showPlants]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    setLoading(true);
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          satellite: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            attribution:
              "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community",
            maxzoom: 19,
          },
          labels: {
            type: "raster",
            tiles: [
              "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            attribution: "Labels &copy; Esri",
            maxzoom: 19,
          },
          clusters: {
            type: "geojson",
            data: clustersToGeoJSON(clusters),
          },
          plants: {
            type: "geojson",
            data: plantsToGeoJSON(plantsRef.current.plants),
          },
        },
        layers: [
          {
            id: "satellite",
            type: "raster",
            source: "satellite",
            minzoom: 0,
            maxzoom: 22,
          },
          {
            id: "labels",
            type: "raster",
            source: "labels",
            minzoom: 0,
            maxzoom: 22,
          },
          {
            id: "plants",
            type: "circle",
            source: "plants",
            layout: { visibility: plantsRef.current.showPlants ? "visible" : "none" },
            paint: {
              "circle-radius": ["interpolate", ["linear"], ["get", "mw"], 1000, 3.5, 7000, 10],
              "circle-color": [
                "match", ["get", "fuel"],
                "nuclear", FUEL_COLORS.nuclear,
                "coal", FUEL_COLORS.coal,
                "gas", FUEL_COLORS.gas,
                "hydro", FUEL_COLORS.hydro,
                "solar", FUEL_COLORS.solar,
                "wind", FUEL_COLORS.wind,
                FUEL_COLORS.other,
              ],
              "circle-opacity": 0.88,
              "circle-stroke-width": 1,
              "circle-stroke-color": "rgba(20,20,20,0.7)",
            },
          },
          {
            id: "cluster-glow",
            type: "circle",
            source: "clusters",
            paint: {
              "circle-radius": ["+", ["get", "radius"], 8],
              "circle-color": markerColor,
              "circle-opacity": 0.28,
              "circle-blur": 0.6,
            },
          },
          {
            id: "cluster-core",
            type: "circle",
            source: "clusters",
            paint: {
              "circle-radius": ["get", "radius"],
              "circle-color": markerColor,
              "circle-stroke-width": 2,
              "circle-stroke-color": "#FAF6F0",
              "circle-opacity": 0.95,
            },
          },
        ],
      },
      center: [-98.35, 39.5],
      zoom: 3.35,
      pitch: 48,
      bearing: -12,
      maxBounds: [
        [-130, 22],
        [-65, 52],
      ],
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    map.dragRotate.enable();
    map.touchZoomRotate.enableRotation();

    const setHover = (name) => {
      if (hoveredRef.current === name) return;
      onHoverRef.current?.(name);
    };

    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 10, maxWidth: "240px" });

    const showPlantPopup = (f) => {
      const { name, utility, source, mw, state } = f.properties;
      const box = document.createElement("div");
      box.style.cssText = "font:600 12px 'DM Sans',sans-serif;color:#142826;line-height:1.35";
      const title = document.createElement("div");
      title.style.cssText = "font-weight:800";
      title.textContent = name;
      const line1 = document.createElement("div");
      line1.textContent = `${(Number(mw) / 1000).toFixed(1)} GW ${source}${state ? ` · ${state}` : ""}`;
      const line2 = document.createElement("div");
      line2.style.color = "#6b6358";
      line2.textContent = utility;
      box.append(title, line1, line2);
      popup.setLngLat(f.geometry.coordinates).setDOMContent(box).addTo(map);
    };

    const onMove = (e) => {
      const feats = map.queryRenderedFeatures(e.point, {
        layers: ["cluster-core", "cluster-glow"],
      });
      if (feats.length) {
        map.getCanvas().style.cursor = "pointer";
        popup.remove();
        setHover(feats[0].properties.name);
        return;
      }
      const plantFeats = plantsRef.current.showPlants && map.getLayer("plants")
        ? map.queryRenderedFeatures(e.point, { layers: ["plants"] })
        : [];
      if (plantFeats.length) {
        map.getCanvas().style.cursor = "crosshair";
        showPlantPopup(plantFeats[0]);
      } else {
        map.getCanvas().style.cursor = "";
        popup.remove();
      }
      setHover(null);
    };

    const onLeave = () => {
      map.getCanvas().style.cursor = "";
      popup.remove();
      setHover(null);
    };

    const onClick = (e) => {
      const feats = map.queryRenderedFeatures(e.point, {
        layers: ["cluster-core", "cluster-glow"],
      });
      if (!feats.length) return;
      const f = feats[0];
      const [lng, lat] = f.geometry.coordinates;
      setHover(f.properties.name);
      map.flyTo({
        center: [lng, lat],
        zoom: Math.max(map.getZoom(), 6.2),
        pitch: 55,
        essential: true,
      });
    };

    let loadTimer = null;
    const finishLoading = () => setLoading(false);

    map.on("load", () => {
      map.resize();
      if (map.getLayer("cluster-glow")) {
        map.setPaintProperty("cluster-glow", "circle-color", markerColor);
      }
      if (map.getLayer("cluster-core")) {
        map.setPaintProperty("cluster-core", "circle-color", markerColor);
      }
      // Style is ready; hide pop once first tiles settle (or shortly after)
      map.once("idle", finishLoading);
      loadTimer = window.setTimeout(finishLoading, 4500);
    });
    map.on("mousemove", onMove);
    map.on("mouseleave", onLeave);
    map.on("click", onClick);

    mapRef.current = map;

    return () => {
      if (loadTimer) window.clearTimeout(loadTimer);
      map.off("mousemove", onMove);
      map.off("mouseleave", onLeave);
      map.off("click", onClick);
      map.remove();
      mapRef.current = null;
    };
    // Mount once; clusters/color updates handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      const source = map.getSource("clusters");
      if (source) source.setData(clustersToGeoJSON(clusters));
    };
    if (map.isStyleLoaded()) apply();
    else map.once("load", apply);
  }, [clusters]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      if (map.getLayer("cluster-glow")) {
        map.setPaintProperty("cluster-glow", "circle-color", markerColor);
      }
      if (map.getLayer("cluster-core")) {
        map.setPaintProperty("cluster-core", "circle-color", markerColor);
      }
    };
    if (map.isStyleLoaded()) apply();
    else map.once("load", apply);
  }, [markerColor]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      const source = map.getSource("plants");
      if (source) source.setData(plantsToGeoJSON(plants));
      if (map.getLayer("plants")) {
        map.setLayoutProperty("plants", "visibility", showPlants ? "visible" : "none");
      }
    };
    if (map.isStyleLoaded()) apply();
    else map.once("load", apply);
  }, [plants, showPlants]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      if (!map.getLayer("cluster-core")) return;
      const highlight = hovered
        ? ["case", ["==", ["get", "name"], hovered], 1.45, 1]
        : 1;
      map.setPaintProperty("cluster-core", "circle-radius", [
        "*",
        ["get", "radius"],
        highlight,
      ]);
      map.setPaintProperty("cluster-glow", "circle-opacity", hovered ? 0.4 : 0.28);
    };
    if (map.isStyleLoaded()) apply();
    else map.once("load", apply);
  }, [hovered]);

  useEffect(() => {
    if (!visible) return;
    const map = mapRef.current;
    if (!map) return;
    // MapLibre needs resize after the container was display:none
    requestAnimationFrame(() => {
      map.resize();
    });
  }, [visible]);

  return (
    <div
      className="dcw-map-wrap"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        borderRadius: "1.25rem",
        overflow: "hidden",
      }}
    >
      <style>{`
        .dcw-map-loader {
          position: absolute;
          inset: 0;
          z-index: 5;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          background: rgba(238, 245, 242, .78);
          transition: opacity .25s ease, visibility .25s ease;
        }
        .dcw-map-loader.is-done {
          opacity: 0;
          visibility: hidden;
        }
        .dcw-map-loader-pop {
          padding: .65rem .9rem;
          border-radius: .7rem;
          background: var(--sprout-surface);
          border: 1px solid var(--sprout-line);
          box-shadow: var(--sprout-shadow);
          color: var(--sprout-accent);
          font: 700 .86rem var(--sprout-display);
        }
      `}</style>

      <div
        className={`dcw-map-loader${loading ? "" : " is-done"}`}
        role="status"
        aria-live="polite"
        aria-busy={loading}
      >
        <div className="dcw-map-loader-pop">Loading the map…</div>
      </div>

      <div
        ref={containerRef}
        className="dcw-map"
        role="application"
        aria-label="Interactive 3D satellite map of major U.S. data center clusters"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      />
    </div>
  );
}
