import type { WeatherCondition } from "../backend";
import type { OpenMeteoWeatherData } from "./weatherDataService";

export interface NASAHistoricalBaseline {
  avgTemperature: number;
  avgHumidity: number;
  avgWindSpeed: number;
}

export interface RefinedPrediction {
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: WeatherCondition;
  latitude: number;
  longitude: number;
  city: string;
  dataSource: "nasaPower";
}

function formatDateYYYYMMDD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

export async function fetchNASAHistoricalData(
  latitude: number,
  longitude: number,
): Promise<NASAHistoricalBaseline> {
  const endDate = new Date();
  endDate.setDate(endDate.getDate() - 2); // NASA POWER has ~2-3 day latency
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 29); // 30 days total

  const start = formatDateYYYYMMDD(startDate);
  const end = formatDateYYYYMMDD(endDate);

  const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,RH2M,WS2M&community=AG&longitude=${longitude}&latitude=${latitude}&start=${start}&end=${end}&format=JSON`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`NASA POWER API failed: ${response.statusText}`);
  }
  const data = await response.json();

  const properties = data?.properties?.parameter;
  if (!properties) {
    throw new Error("Unexpected NASA POWER API response structure.");
  }

  const t2mValues = Object.values(properties.T2M ?? {}) as number[];
  const rh2mValues = Object.values(properties.RH2M ?? {}) as number[];
  const ws2mValues = Object.values(properties.WS2M ?? {}) as number[];

  const validT2m = t2mValues.filter((v) => v > -900);
  const validRh2m = rh2mValues.filter((v) => v > -900);
  const validWs2m = ws2mValues.filter((v) => v > -900);

  const avg = (arr: number[]) =>
    arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

  // NASA WS2M is in m/s, convert to km/h
  const avgWindSpeedKmh = avg(validWs2m) * 3.6;

  return {
    avgTemperature: avg(validT2m),
    avgHumidity: avg(validRh2m),
    avgWindSpeed: avgWindSpeedKmh,
  };
}

export function computeRefinedPrediction(
  currentData: OpenMeteoWeatherData,
  baseline: NASAHistoricalBaseline,
): RefinedPrediction {
  // Blend: 70% current Open-Meteo data, 30% NASA historical baseline
  const CURRENT_WEIGHT = 0.7;
  const HISTORICAL_WEIGHT = 0.3;

  const temperature =
    currentData.temperature * CURRENT_WEIGHT +
    baseline.avgTemperature * HISTORICAL_WEIGHT;

  const humidity =
    currentData.humidity * CURRENT_WEIGHT +
    baseline.avgHumidity * HISTORICAL_WEIGHT;

  const windSpeed =
    currentData.windSpeed * CURRENT_WEIGHT +
    baseline.avgWindSpeed * HISTORICAL_WEIGHT;

  return {
    temperature: Math.round(temperature * 10) / 10,
    humidity: Math.round(humidity),
    windSpeed: Math.round(windSpeed * 10) / 10,
    condition: currentData.condition,
    latitude: currentData.latitude,
    longitude: currentData.longitude,
    city: currentData.city,
    dataSource: "nasaPower",
  };
}
