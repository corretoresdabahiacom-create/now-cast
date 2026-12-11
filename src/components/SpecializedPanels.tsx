import React from 'react';
import { WeatherData, LanguageCode } from '../types';
import { translations } from '../i18n';
import { Sprout, Waves, Sun, ShieldAlert } from 'lucide-react';

interface SpecializedPanelsProps {
  weather: WeatherData | null;
  lang: LanguageCode;
}

export const SpecializedPanels: React.FC<SpecializedPanelsProps> = ({ weather, lang }) => {
  const t = translations[lang] || translations.pt;

  const et = weather?.agro.et ?? '4.2mm/dia';
  const ndvi = weather?.agro.ndvi ?? '0.78 (Ótimo)';
  const irradiance = weather?.solar.irradiance ?? '840 W/m²';
  const tideSurge = weather?.tides.surgeRisk ?? 'Baixa';

  return (
    <div className="col-span-12 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 h-full">
      {/* Agriculture Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col justify-between shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 mb-3 text-emerald-600 dark:text-emerald-400">
            <Sprout className="w-4 h-4 shrink-0" />
            <h4 className="text-xs font-bold tracking-wide">{t.agroMonitor}</h4>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="p-2 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 block">{t.evapotranspiration}</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-xs mt-0.5 block font-mono">{et}</span>
            </div>
            <div className="p-2 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 block">{t.ndviIndex}</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-xs mt-0.5 block font-mono">{ndvi}</span>
            </div>
          </div>
        </div>
        <div className="mt-2 text-[9px] text-slate-400 uppercase tracking-wider">Satélite Sentinel-2 Sync</div>
      </div>

      {/* Marine/Tide Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col justify-between shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 mb-3 text-blue-600 dark:text-blue-400">
            <Waves className="w-4 h-4 shrink-0" />
            <h4 className="text-xs font-bold tracking-wide">{t.tidesPanel}</h4>
          </div>
          
          <div className="flex items-end space-x-1.5 h-10 px-1 pt-2">
            <div className="w-full bg-blue-100 dark:bg-blue-950 h-2 rounded-t transition-all" />
            <div className="w-full bg-blue-200 dark:bg-blue-900 h-4 rounded-t transition-all" />
            <div className="w-full bg-blue-500 dark:bg-blue-400 h-8 rounded-t relative">
              <div className="absolute -top-3 left-0 w-full text-[8px] text-center font-bold font-mono text-blue-600 dark:text-blue-300">0.4m</div>
            </div>
            <div className="w-full bg-blue-300 dark:bg-blue-800 h-5 rounded-t transition-all" />
          </div>
        </div>

        <div className="text-[9px] mt-2 text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider truncate">
          Baixa-mar: 14:32 • Ressaca: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{tideSurge}</span>
        </div>
      </div>

      {/* Solar Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col justify-between shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 mb-3 text-amber-500">
            <Sun className="w-4 h-4 shrink-0" />
            <h4 className="text-xs font-bold tracking-wide">{t.solarPanel}</h4>
          </div>
          <div className="text-2xl font-mono font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            {irradiance}
          </div>
        </div>
        <div className="text-[10px] text-slate-400 mt-1 uppercase font-medium">{t.directIrradiance}</div>
      </div>

      {/* Alerts System (Exact dark slate-900 panel from design) */}
      <div className="bg-slate-900 dark:bg-slate-950 rounded-2xl p-4 text-white border border-slate-800 flex flex-col justify-between shadow-md">
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-red-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{t.alerts}</span>
            </h4>
            <span className="animate-pulse w-2 h-2 rounded-full bg-red-500 shadow-sm shadow-red-500" />
          </div>

          <div className="space-y-2 max-h-24 overflow-y-auto pr-1">
            <div className="text-[10px] leading-snug border-l-2 border-red-500 pl-2 py-0.5 bg-red-500/10 rounded-r">
              <span className="font-bold text-red-300">ALERTA DE RAIO:</span> Incidência alta em 30km no setor Norte.
            </div>
            <div className="text-[10px] leading-snug border-l-2 border-amber-500 pl-2 py-0.5 bg-amber-500/10 rounded-r">
              <span className="font-bold text-amber-300">GEOFENCE:</span> Tarefa prioritária em Santos agendada.
            </div>
          </div>
        </div>

        <div className="mt-2 text-[9px] text-slate-400 font-mono text-right">INMET / Defesa Civil Sync</div>
      </div>
    </div>
  );
};
