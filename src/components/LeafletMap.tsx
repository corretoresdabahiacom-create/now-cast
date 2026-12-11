import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Task, LanguageCode } from '../types';
import { translations } from '../i18n';
import { Layers, MapPin, AlertTriangle } from 'lucide-react';

interface LeafletMapProps {
  tasks: Task[];
  onSelectCoordinates?: (lat: number, lng: number) => void;
  lang: LanguageCode;
}

export const LeafletMap: React.FC<LeafletMapProps> = ({ tasks, onSelectCoordinates, lang }) => {
  const t = translations[lang] || translations.pt;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapInstanceRef.current) return;

    // Initialize Leaflet map centered on São Paulo / Brazil
    const map = L.map(containerRef.current, {
      center: [-23.5505, -46.6333],
      zoom: 6,
      zoomControl: false,
      attributionControl: false
    });

    // Add CartoDB Positron clean light tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    markersGroupRef.current = layerGroup;
    mapInstanceRef.current = map;

    // Add simulated weather radar precipitation polygons
    const highRiskPolygon = L.polygon([
      [-20.1, -44.5],
      [-21.2, -43.0],
      [-22.5, -45.0],
      [-21.0, -46.5]
    ], {
      color: '#ef4444',
      fillColor: '#ef4444',
      fillOpacity: 0.35,
      weight: 2
    }).bindPopup('<strong>ALERTA INMET:</strong> Chuva intensa e raios. Evitar operações de campo.');
    highRiskPolygon.addTo(layerGroup);

    const stableCircle = L.circle([-23.9618, -46.3322], {
      color: '#3b82f6',
      fillColor: '#60a5fa',
      fillOpacity: 0.25,
      radius: 35000,
      weight: 1.5
    }).bindPopup('<strong>Setor Costeiro:</strong> Estável, com monitoramento ativo de marés Stormglass.');
    stableCircle.addTo(layerGroup);

    // Map click handler to trigger georeferencing
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (onSelectCoordinates) {
        onSelectCoordinates(e.latlng.lat, e.latlng.lng);
      }
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [onSelectCoordinates]);

  // Update task markers when tasks prop changes
  useEffect(() => {
    if (!markersGroupRef.current || !mapInstanceRef.current) return;

    // Clear previous dynamic task markers
    markersGroupRef.current.eachLayer((layer: any) => {
      if (layer.options?.isTaskMarker) {
        markersGroupRef.current?.removeLayer(layer);
      }
    });

    tasks.forEach((task) => {
      const color = task.priority === 'alta' ? '#ef4444' : task.priority === 'moderada' ? '#3b82f6' : '#64748b';
      
      const customIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center;"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });

      const marker = L.marker([task.lat, task.lng], {
        icon: customIcon,
        isTaskMarker: true
      } as any);

      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; min-width: 150px;">
          <div style="font-size: 11px; font-weight: bold; color: #1e293b;">${task.title}</div>
          <div style="font-size: 9px; color: #64748b; margin-top: 2px;">${task.locationName}</div>
          <div style="font-size: 9px; font-weight: bold; color: ${color}; text-transform: uppercase; margin-top: 4px;">Prioridade: ${task.priority}</div>
        </div>
      `);

      marker.addTo(markersGroupRef.current!);
    });
  }, [tasks]);

  return (
    <section className="col-span-12 lg:col-span-5 bg-slate-200 dark:bg-slate-800 rounded-2xl overflow-hidden relative border border-slate-300 dark:border-slate-700 shadow-xs flex flex-col min-h-[260px] h-full">
      <div ref={containerRef} className="w-full h-full min-h-[260px] flex-1 z-10" />

      {/* Map Overlays (Exact design HTML styling) */}
      <div className="absolute top-3 left-3 flex flex-col space-y-1.5 z-20 pointer-events-none">
        <span className="bg-red-500/85 backdrop-blur-xs text-white text-[9px] px-2.5 py-0.5 rounded-full uppercase font-bold shadow-sm flex items-center gap-1 w-max">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
          <span>Risco Alto - Nordeste SP</span>
        </span>
        <span className="bg-blue-500/85 backdrop-blur-xs text-white text-[9px] px-2.5 py-0.5 rounded-full uppercase font-bold shadow-sm flex items-center gap-1 w-max">
          <span>●</span>
          <span>Estável - Costeiro</span>
        </span>
      </div>

      <div className="absolute bottom-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[10px] text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider z-20 shadow pointer-events-none flex items-center gap-1.5">
        <Layers className="w-3.5 h-3.5 text-[#87ceeb]" />
        <span>{t.precipitationMap}</span>
      </div>
    </section>
  );
};
