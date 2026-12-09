import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  LandslideZone, 
  EvacuationShelter, 
  RoadblockIncident 
} from '../types';
import { 
  Layers, 
  MapPin, 
  ShieldCheck, 
  AlertOctagon, 
  Compass, 
  Maximize2, 
  Navigation2,
  Eye,
  Crosshair
} from 'lucide-react';

interface GisMapProps {
  zones: LandslideZone[];
  shelters: EvacuationShelter[];
  roadblocks: RoadblockIncident[];
  selectedZone: LandslideZone | null;
  onSelectZone: (zone: LandslideZone) => void;
  onSelectShelter?: (shelter: EvacuationShelter) => void;
}

type BasemapType = 'satellite-hybrid' | 'streets' | 'topo' | 'tactical';

interface BasemapConfig {
  name: string;
  url: string;
  options: L.TileLayerOptions;
  labelOverlays?: { url: string; options: L.TileLayerOptions }[];
}

const BASEMAP_CONFIGS: Record<BasemapType, BasemapConfig> = {
  'satellite-hybrid': {
    name: 'Satellite Hybrid',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    options: {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri World Imagery',
    },
    labelOverlays: [
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        options: { maxZoom: 19, attribution: 'Places &copy; Esri' },
      },
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
        options: { maxZoom: 19, attribution: 'Highways &copy; Esri' },
      },
    ],
  },
  streets: {
    name: 'Google Streets',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    options: {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    },
  },
  topo: {
    name: 'Topographic',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    options: {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri Topo',
    },
  },
  tactical: {
    name: 'Tactical Dark',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    options: {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri Canvas',
    },
    labelOverlays: [
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        options: { maxZoom: 19, attribution: 'Labels &copy; Esri' },
      },
    ],
  },
};

export const GisMap: React.FC<GisMapProps> = ({
  zones,
  shelters,
  roadblocks,
  selectedZone,
  onSelectZone,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const labelsLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const heatCirclesLayerGroupRef = useRef<L.LayerGroup | null>(null);

  const [basemap, setBasemap] = useState<BasemapType>('satellite-hybrid');
  const [showPlaceLabels, setShowPlaceLabels] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [showShelters, setShowShelters] = useState(true);
  const [showRoadblocks, setShowRoadblocks] = useState(true);
  const [showHazardRadius, setShowHazardRadius] = useState(true);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Centered around Northeast India (Assam, Meghalaya, Sikkim)
    const map = L.map(mapContainerRef.current, {
      center: [25.85, 91.8],
      zoom: 7,
      zoomControl: false,
      attributionControl: false,
    });

    // Zoom control in top right
    L.control.zoom({ position: 'topright' }).addTo(map);

    const labelsGroup = L.layerGroup().addTo(map);
    const heatGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    labelsLayerGroupRef.current = labelsGroup;
    heatCirclesLayerGroupRef.current = heatGroup;
    markersLayerGroupRef.current = markersGroup;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Handle Basemap and Place Labels Switch
  useEffect(() => {
    const map = mapInstanceRef.current;
    const labelsGroup = labelsLayerGroupRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    if (labelsGroup) {
      labelsGroup.clearLayers();
    }

    const config = BASEMAP_CONFIGS[basemap];
    const newBaseLayer = L.tileLayer(config.url, config.options).addTo(map);
    newBaseLayer.bringToBack();
    tileLayerRef.current = newBaseLayer;

    // Attach reference place names, town labels and highways if enabled
    if (showPlaceLabels && config.labelOverlays && labelsGroup) {
      config.labelOverlays.forEach((overlayConfig) => {
        const overlay = L.tileLayer(overlayConfig.url, overlayConfig.options);
        labelsGroup.addLayer(overlay);
      });
    }
  }, [basemap, showPlaceLabels]);

  // Update Markers and overlays
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerGroupRef.current;
    const heatGroup = heatCirclesLayerGroupRef.current;
    if (!map || !markersGroup || !heatGroup) return;

    markersGroup.clearLayers();
    heatGroup.clearLayers();

    // 1. Render Landslide Zones
    if (showZones) {
      zones.forEach((zone) => {
        const isSelected = selectedZone?.id === zone.id;
        const color =
          zone.riskLevel === 'CRITICAL'
            ? '#f43f5e' // Rose
            : zone.riskLevel === 'HIGH'
            ? '#f59e0b' // Amber
            : zone.riskLevel === 'WATCH'
            ? '#eab308' // Yellow
            : '#10b981'; // Emerald

        // Hazard impact radius circle
        if (showHazardRadius) {
          const radiusMeters =
            zone.riskLevel === 'CRITICAL' ? 12000 : zone.riskLevel === 'HIGH' ? 8000 : 4000;
          const circle = L.circle([zone.lat, zone.lng], {
            radius: radiusMeters,
            color: color,
            weight: isSelected ? 2 : 1,
            opacity: isSelected ? 0.9 : 0.5,
            fillColor: color,
            fillOpacity: zone.riskLevel === 'CRITICAL' ? 0.16 : 0.08,
            dashArray: zone.riskLevel === 'CRITICAL' ? undefined : '4, 6',
          });
          heatGroup.addLayer(circle);
        }

        // Custom Div Icon
        const iconHtml = `
          <div class="relative flex items-center justify-center cursor-pointer group">
            ${
              zone.riskLevel === 'CRITICAL'
                ? `<div class="absolute -inset-2 rounded-full bg-rose-500/40 animate-ping"></div>`
                : ''
            }
            <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-xl border-2 transition-transform duration-200 group-hover:scale-110 ${
              isSelected ? 'ring-4 ring-white/60 scale-110' : ''
            }" style="background-color: ${color}20; border-color: ${color}; color: #ffffff;">
              <span style="background-color: ${color};" class="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-mono shadow-inner">
                ${zone.riskLevel === 'CRITICAL' ? '!' : zone.riskLevel === 'HIGH' ? '▲' : '●'}
              </span>
            </div>
            <div class="absolute top-8 whitespace-nowrap bg-slate-950/95 text-slate-100 text-[11px] font-sans font-semibold px-2 py-0.5 rounded-md border border-slate-700/80 shadow-xl pointer-events-none z-20 flex items-center gap-1.5 backdrop-blur-md">
              <span class="w-1.5 h-1.5 rounded-full inline-block" style="background-color: ${color};"></span>
              <span>${zone.name}</span>
              <span class="text-[9px] font-mono text-cyan-300 font-normal">(${zone.district})</span>
            </div>
          </div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: 'custom-landslide-marker',
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const marker = L.marker([zone.lat, zone.lng], { icon: customIcon });

        marker.on('click', () => {
          onSelectZone(zone);
        });

        markersGroup.addLayer(marker);
      });
    }

    // 2. Render Evacuation Shelters
    if (showShelters) {
      shelters.forEach((shelter) => {
        const shelterHtml = `
          <div class="relative flex items-center justify-center cursor-pointer group" title="${shelter.name}">
            <div class="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-400 text-emerald-300 flex items-center justify-center text-[10px] font-bold shadow-md shadow-emerald-950/80">
              ☖
            </div>
            <div class="absolute top-6.5 whitespace-nowrap bg-slate-950/90 text-emerald-300 text-[9px] font-mono px-1.5 py-0.5 rounded border border-emerald-800/80 shadow pointer-events-none z-20">
              ${shelter.name}
            </div>
          </div>
        `;
        const shelterIcon = L.divIcon({
          html: shelterHtml,
          className: 'custom-shelter-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker([shelter.lat, shelter.lng], { icon: shelterIcon });
        marker.bindPopup(`
          <div class="font-sans text-xs bg-slate-900 text-slate-100 p-1">
            <div class="font-bold text-emerald-400">${shelter.name}</div>
            <div class="text-slate-300 mt-1">Occupancy: <b>${shelter.currentOccupancy} / ${shelter.capacity}</b></div>
            <div class="text-slate-400 mt-0.5">Medical Aid: ${shelter.medicalFacilities ? 'Equipped' : 'Basic'}</div>
            <div class="text-slate-400 font-mono text-[10px] mt-1">Contact: ${shelter.contactNumber}</div>
          </div>
        `);
        markersGroup.addLayer(marker);
      });
    }

    // 3. Render Roadblocks
    if (showRoadblocks) {
      roadblocks.forEach((rb) => {
        const rbHtml = `
          <div class="relative flex items-center justify-center cursor-pointer" title="${rb.roadName}: ${rb.type}">
            <div class="w-6 h-6 rounded-sm bg-orange-600/30 border border-orange-500 text-orange-200 flex items-center justify-center text-[11px] font-bold shadow-md animate-pulse">
              ⛔
            </div>
            <div class="absolute top-6.5 whitespace-nowrap bg-slate-950/90 text-amber-300 text-[9px] font-mono px-1.5 py-0.5 rounded border border-amber-800/80 shadow pointer-events-none z-20">
              ${rb.roadName}
            </div>
          </div>
        `;
        const rbIcon = L.divIcon({
          html: rbHtml,
          className: 'custom-roadblock-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker([rb.lat, rb.lng], { icon: rbIcon });
        marker.bindPopup(`
          <div class="font-sans text-xs bg-slate-900 text-slate-100 p-1">
            <div class="font-bold text-orange-400 font-mono">${rb.roadName}</div>
            <div class="text-rose-300 mt-1 font-semibold">${rb.type} (${rb.severity})</div>
            <div class="text-slate-400 text-[10px] mt-1">ETA: ${rb.clearingEta}</div>
          </div>
        `);
        markersGroup.addLayer(marker);
      });
    }
  }, [zones, shelters, roadblocks, selectedZone, showZones, showShelters, showRoadblocks, showHazardRadius, onSelectZone]);

  // Fly to selected zone
  const flyToZone = (zone: LandslideZone) => {
    onSelectZone(zone);
    mapInstanceRef.current?.flyTo([zone.lat, zone.lng], 10, {
      duration: 1.5,
    });
  };

  const focusPreset = (lat: number, lng: number, zoom: number) => {
    mapInstanceRef.current?.flyTo([lat, lng], zoom, { duration: 1.2 });
  };

  return (
    <div className="relative w-full h-[600px] lg:h-[680px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl">
      {/* Map Viewport Container */}
      <div id="asgaurd-leaflet-map" ref={mapContainerRef} className="w-full h-full" />

      {/* Top Left Floating Tactical Controls */}
      <div className="absolute top-3 left-3 z-[1000] flex flex-col gap-2 pointer-events-auto">
        <div className="bg-slate-900/90 backdrop-blur-md p-2 rounded-lg border border-slate-700/80 shadow-xl flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-rose-400" />
          <span className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
            GIS Target Lock
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            WGS84 EPSG:4326
          </span>
        </div>

        {/* Quick Regional Focus Presets */}
        <div className="bg-slate-900/90 backdrop-blur-md p-1.5 rounded-lg border border-slate-700/80 shadow-xl flex flex-wrap gap-1 max-w-xs sm:max-w-md">
          <button
            id="preset-all"
            onClick={() => focusPreset(25.85, 91.8, 7)}
            className="px-2 py-1 text-[11px] font-mono rounded bg-slate-800 text-slate-300 hover:bg-slate-700 transition"
          >
            NE Region Overview
          </button>
          <button
            id="preset-sikkim"
            onClick={() => focusPreset(27.185, 88.512, 10)}
            className="px-2 py-1 text-[11px] font-mono rounded bg-rose-950/60 text-rose-300 border border-rose-800/60 hover:bg-rose-900/60 transition"
          >
            Sikkim NH-10
          </button>
          <button
            id="preset-haflong"
            onClick={() => focusPreset(25.176, 93.023, 10)}
            className="px-2 py-1 text-[11px] font-mono rounded bg-rose-950/60 text-rose-300 border border-rose-800/60 hover:bg-rose-900/60 transition"
          >
            Haflong Dima Hasao
          </button>
          <button
            id="preset-kohima"
            onClick={() => focusPreset(25.628, 94.112, 10)}
            className="px-2 py-1 text-[11px] font-mono rounded bg-amber-950/60 text-amber-300 border border-amber-800/60 hover:bg-amber-900/60 transition"
          >
            Kohima NH-29
          </button>
          <button
            id="preset-aizawl"
            onClick={() => focusPreset(23.745, 92.708, 10)}
            className="px-2 py-1 text-[11px] font-mono rounded bg-amber-950/60 text-amber-300 border border-amber-800/60 hover:bg-amber-900/60 transition"
          >
            Aizawl Hunthar
          </button>
        </div>
      </div>

      {/* Layer Toggles Floating in Bottom Left */}
      <div className="absolute bottom-4 left-3 z-[1000] bg-slate-900/90 backdrop-blur-md p-3 rounded-lg border border-slate-700/80 shadow-xl pointer-events-auto">
        <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-300 mb-2 border-b border-slate-800 pb-1.5">
          <Layers className="w-3.5 h-3.5 text-cyan-400" />
          <span>TACTICAL LAYERS</span>
        </div>
        <div className="flex flex-col gap-1.5 text-[11px] font-mono text-slate-300">
          <label className="flex items-center gap-2 cursor-pointer hover:text-white">
            <input
              type="checkbox"
              checked={showZones}
              onChange={(e) => setShowZones(e.target.checked)}
              className="accent-rose-500 rounded"
            />
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
              Landslide Hazard Sectors ({zones.length})
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer hover:text-white">
            <input
              type="checkbox"
              checked={showHazardRadius}
              onChange={(e) => setShowHazardRadius(e.target.checked)}
              className="accent-purple-500 rounded"
            />
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400 inline-block" />
              Runout Debris Buffers
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer hover:text-white">
            <input
              type="checkbox"
              checked={showShelters}
              onChange={(e) => setShowShelters(e.target.checked)}
              className="accent-emerald-500 rounded"
            />
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              NDMA Relief Camps ({shelters.length})
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer hover:text-white">
            <input
              type="checkbox"
              checked={showRoadblocks}
              onChange={(e) => setShowRoadblocks(e.target.checked)}
              className="accent-orange-500 rounded"
            />
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-orange-500 inline-block" />
              Highway Blockages ({roadblocks.length})
            </span>
          </label>
        </div>

        {/* Basemap Selection with Google Maps Style Place Names & Highways */}
        <div className="mt-2.5 pt-2 border-t border-slate-800">
          <div className="text-[10px] text-slate-400 font-mono font-bold mb-1.5 uppercase tracking-wider flex items-center justify-between">
            <span>MAP STYLE & LABELS</span>
            <span className="text-emerald-400 font-normal text-[9px]">GOOGLE MAPS HYBRID</span>
          </div>

          <div className="grid grid-cols-2 gap-1 mb-2">
            <button
              id="btn-basemap-satellite-hybrid"
              onClick={() => setBasemap('satellite-hybrid')}
              className={`px-2 py-1 text-[10px] font-mono rounded text-center transition flex items-center justify-center gap-1 ${
                basemap === 'satellite-hybrid'
                  ? 'bg-rose-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
              title="High-resolution Satellite with Google Maps place names & highways"
            >
              <span>🛰️ Satellite Hybrid</span>
            </button>
            <button
              id="btn-basemap-streets"
              onClick={() => setBasemap('streets')}
              className={`px-2 py-1 text-[10px] font-mono rounded text-center transition flex items-center justify-center gap-1 ${
                basemap === 'streets'
                  ? 'bg-rose-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
              title="Daylight streets map showing all cities, towns, and roads"
            >
              <span>🗺️ Google Streets</span>
            </button>
            <button
              id="btn-basemap-topo"
              onClick={() => setBasemap('topo')}
              className={`px-2 py-1 text-[10px] font-mono rounded text-center transition flex items-center justify-center gap-1 ${
                basemap === 'topo'
                  ? 'bg-rose-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
              title="Topographic elevation contours & mountain passes"
            >
              <span>⛰️ Topographic</span>
            </button>
            <button
              id="btn-basemap-tactical"
              onClick={() => setBasemap('tactical')}
              className={`px-2 py-1 text-[10px] font-mono rounded text-center transition flex items-center justify-center gap-1 ${
                basemap === 'tactical'
                  ? 'bg-rose-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
              title="Dark canvas with glowing place names"
            >
              <span>🎯 Tactical Dark</span>
            </button>
          </div>

          {/* Place Names & Highway Labels Toggle */}
          <label className="flex items-center gap-2 cursor-pointer pt-1 border-t border-slate-800/60 text-[10px] font-mono text-cyan-300 hover:text-cyan-200">
            <input
              type="checkbox"
              checked={showPlaceLabels}
              onChange={(e) => setShowPlaceLabels(e.target.checked)}
              className="accent-cyan-400 rounded"
            />
            <span>Show Cities, Towns & Highways</span>
          </label>
        </div>
      </div>

      {/* Selected Sector Quick Card on Top Right */}
      {selectedZone && (
        <div className="absolute top-3 right-14 z-[1000] bg-slate-950/95 backdrop-blur-md p-3.5 rounded-xl border border-slate-700 shadow-2xl max-w-sm pointer-events-auto">
          <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    selectedZone.riskLevel === 'CRITICAL'
                      ? 'bg-rose-500 animate-ping'
                      : selectedZone.riskLevel === 'HIGH'
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                />
                <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-rose-400">
                  {selectedZone.riskLevel} ALERT
                </span>
              </div>
              <h3 className="text-sm font-bold font-display text-white mt-0.5 leading-snug">
                {selectedZone.name}
              </h3>
              <p className="text-[11px] text-slate-400">{selectedZone.district}, {selectedZone.state}</p>
            </div>
            <button
              onClick={() => flyToZone(selectedZone)}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              title="Center on map"
            >
              <Navigation2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2.5 text-xs font-mono">
            <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">Factor of Safety</div>
              <div className={`text-sm font-bold ${selectedZone.factorOfSafety < 1.0 ? 'text-rose-400' : 'text-amber-400'}`}>
                {selectedZone.factorOfSafety.toFixed(2)} FoS
              </div>
            </div>
            <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">24h Precip / Limit</div>
              <div className="text-sm font-bold text-cyan-400">
                {selectedZone.rainfall24h} / {selectedZone.rainfallThreshold} mm
              </div>
            </div>
            <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">Soil Saturation</div>
              <div className="text-sm font-bold text-blue-300">
                {selectedZone.soilMoisture}%
              </div>
            </div>
            <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">Slope Incline</div>
              <div className="text-sm font-bold text-amber-300">
                {selectedZone.slopeAngle}° Angle
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono text-slate-300 pt-2 border-t border-slate-800/80">
            <span>Pop. Exposure: <b>{selectedZone.population.toLocaleString()}</b></span>
            <span className="text-rose-400 font-bold">{selectedZone.activeStatus}</span>
          </div>
        </div>
      )}

      {/* Map Bottom Right Legend */}
      <div className="absolute bottom-4 right-3 z-[1000] bg-slate-900/90 backdrop-blur-md px-3 py-2 rounded-lg border border-slate-700/80 text-[10px] font-mono text-slate-400 flex items-center gap-3">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Critical FoS &lt; 1.0
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> High FoS 1.0 - 1.15
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" /> Watch
        </span>
      </div>
    </div>
  );
};
