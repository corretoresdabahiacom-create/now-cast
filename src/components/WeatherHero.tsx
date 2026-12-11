import React, { useEffect, useState } from 'react';
import { WeatherData, LanguageCode } from '../types';
import { translations } from '../i18n';
import { Wind, Droplets, ThermometerSun, ShieldCheck, CloudLightning, RefreshCw } from 'lucide-react';

interface WeatherHeroProps {
  weather: WeatherData | null;
  loading: boolean;
  onRefresh: () => void;
  lang: LanguageCode;
}

export const WeatherHero: React.FC<WeatherHeroProps> = ({ weather, loading, onRefresh, lang }) => {
  const t = translations[lang] || translations.pt;
  const [utcTime, setUtcTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = String(now.getUTCHours()).padStart(2, '0');
      const mins = String(now.getUTCMinutes()).padStart(2, '0');
      const secs = String(now.getUTCSeconds()).padStart(2, '0');
      setUtcTime(`${hrs}:${mins}:${secs} UTC`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const temp = weather?.temp ?? 24.2;
  const city = weather?.city ?? 'São Paulo, SP';
  const condition = weather?.condition ?? 'Céu Limpo';
  const windSpeed = weather?.windSpeed ?? 12;
  const windDir = weather?.windDir ?? 'SE';
  const humidity = weather?.humidity ?? 58;
  const feelsLike = weather?.feelsLike ?? 26.0;

  const owmVal = weather?.consensus.owm ?? 90;
  const inmetVal = weather?.consensus.inmet ?? 88;
  const noaaVal = weather?.consensus.noaa ?? 92;
  const avgVal = weather?.consensus.average ?? 90;

  return (
    <section className="col-span-12 lg:col-span-8 bg-gradient-to-br from-[#87ceeb] to-blue-600 dark:from-blue-900 dark:to-indigo-950 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[220px]">
      {/* Top right live indicator & refresh badge */}
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <button
          onClick={onRefresh}
          disabled={loading}
          className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg backdrop-blur-md transition-all cursor-pointer text-white disabled:opacity-50"
          title="Atualizar dados meteorológicos (OWM / NOAA / Stormglass)"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
        <div className="text-xs font-mono bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/30 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
          <span>LIVE: {utcTime || '12:45 UTC'}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mt-2">
        <div>
          <div className="text-5xl sm:text-6xl font-bold font-display tracking-tight mb-2 drop-shadow-sm">
            {temp}°C
          </div>
          <div className="text-lg sm:text-xl font-medium tracking-wide flex items-center gap-2">
            <span>{condition}</span>
            <span>•</span>
            <span className="font-semibold text-blue-100">{city}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-6 text-sm opacity-95">
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full backdrop-blur-xs">
              <Wind className="w-4 h-4 text-blue-200" />
              <span>Vento: {windSpeed}km/h {windDir}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full backdrop-blur-xs">
              <Droplets className="w-4 h-4 text-sky-200" />
              <span>Umidade: {humidity}%</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full backdrop-blur-xs">
              <ThermometerSun className="w-4 h-4 text-amber-200" />
              <span>S. Térmica: {feelsLike}°C</span>
            </div>
          </div>
        </div>

        {/* AI Consensus Panel (Now Engine) */}
        <div className="bg-white/10 dark:bg-slate-900/40 backdrop-blur-md rounded-xl p-4 w-full sm:w-64 border border-white/25 shadow-xl shrink-0">
          <div className="text-[10px] uppercase tracking-widest font-bold mb-3 flex items-center justify-between border-b border-white/15 pb-1.5">
            <span className="text-blue-100">{t.liveConsensus}</span>
            <span className="text-emerald-300 flex items-center gap-1">
              <span>●</span>
              <span>{t.reliable}</span>
            </span>
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            <div>
              <div className="flex justify-between text-[11px] mb-0.5">
                <span>INMET (Brasil)</span>
                <span className="font-bold">{inmetVal}%</span>
              </div>
              <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                <div className="bg-white h-full transition-all duration-500" style={{ width: `${inmetVal}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-0.5">
                <span>NOAA (Global)</span>
                <span className="font-bold">{noaaVal}%</span>
              </div>
              <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                <div className="bg-white h-full transition-all duration-500" style={{ width: `${noaaVal}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-0.5">
                <span>OWM Satélite</span>
                <span className="font-bold">{owmVal}%</span>
              </div>
              <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                <div className="bg-white h-full transition-all duration-500" style={{ width: `${owmVal}%` }} />
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-white/15 text-center flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="text-base font-bold tracking-tight">{avgVal}% {t.realForecast}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
