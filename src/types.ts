export type Priority = 'alta' | 'moderada' | 'baixa';

export interface Task {
  id: string;
  title: string;
  locationName: string;
  lat: number;
  lng: number;
  priority: Priority;
  completed: boolean;
  dueDate?: string;
  countdown?: string;
  calendarSynced?: boolean;
  biometricProtected?: boolean;
}

export interface TideItem {
  time: string;
  height: string;
  type: 'Alta' | 'Baixa';
  surgeRisk: string;
}

export interface Phenomenon {
  name: string;
  status: string;
  impact: string;
}

export interface AlertItem {
  id: string;
  title: string;
  desc: string;
  level: 'critico' | 'alto' | 'moderado' | 'info';
  time: string;
}

export interface WeatherData {
  city: string;
  temp: number;
  humidity: number;
  windSpeed: number;
  windDir: string;
  feelsLike: number;
  condition: string;
  rainVol: number;
  lastUpdated: string;
  consensus: {
    owm: number;
    inmet: number;
    noaa: number;
    average: number;
    summary: string;
  };
  tides: {
    table: TideItem[];
    surgeRisk: string;
    lowTideNext: string;
  };
  agro: {
    et: string;
    ndvi: string;
    soilMoisture: string;
    plantingScore: number;
    sprayingScore: number;
    harvestScore: number;
  };
  livestock: {
    thermalStress: string;
    waterAvailability: string;
    bovineComfortScore: string;
  };
  solar: {
    irradiance: string;
    estimatedProd: string;
    cloudiness: string;
  };
  astro: {
    sunrise: string;
    sunset: string;
    moonPhase: string;
  };
  phenomena: Phenomenon[];
  alerts: AlertItem[];
}

export type LanguageCode = 'pt' | 'en' | 'es' | 'fr' | 'zh' | 'de' | 'it';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserAccount {
  email: string;
  name: string;
  avatar: string;
  role: 'user' | 'admin';
  biometricEnabled: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'consensus';
  text: string;
  timestamp: string;
  roleTag?: string;
}
