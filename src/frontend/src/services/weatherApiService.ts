// Weather API Service - fetches from Open-Meteo and NASA POWER APIs

export interface GeocodingResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  admin1?: string;
}

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  precipitation: number;
  weatherCode: number;
  cloudCover: number;
  windSpeed: number;
  windDirection: number;
  uvIndex: number;
}

export interface DailyForecast {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  windSpeedMax: number;
  uvIndexMax: number;
}

export interface OpenMeteoData {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  current: CurrentWeather;
  daily: DailyForecast[];
}

export interface NasaPowerData {
  avgSolarRadiation: number;
  avgTemperature: number;
  avgWindSpeed: number;
  avgHumidity: number;
  avgPrecipitation: number;
}

export async function geocodeCity(query: string): Promise<GeocodingResult[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed: ${res.statusText}`);
  const data = await res.json();
  if (!data.results || data.results.length === 0) return [];
  return data.results.map(
    (r: {
      name: string;
      country: string;
      latitude: number;
      longitude: number;
      admin1?: string;
    }) => ({
      name: r.name,
      country: r.country,
      latitude: r.latitude,
      longitude: r.longitude,
      admin1: r.admin1,
    }),
  );
}

export async function fetchOpenMeteoForecast(
  latitude: number,
  longitude: number,
): Promise<{ current: CurrentWeather; daily: DailyForecast[] }> {
  const url = [
    "https://api.open-meteo.com/v1/forecast",
    `?latitude=${latitude}&longitude=${longitude}`,
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,uv_index",
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,uv_index_max",
    "&timezone=auto&forecast_days=7",
  ].join("");

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo forecast failed: ${res.statusText}`);
  const data = await res.json();

  const c = data.current;
  const current: CurrentWeather = {
    temperature: c.temperature_2m ?? 0,
    feelsLike: c.apparent_temperature ?? 0,
    humidity: c.relative_humidity_2m ?? 0,
    precipitation: c.precipitation ?? 0,
    weatherCode: c.weather_code ?? 0,
    cloudCover: c.cloud_cover ?? 0,
    windSpeed: c.wind_speed_10m ?? 0,
    windDirection: c.wind_direction_10m ?? 0,
    uvIndex: c.uv_index ?? 0,
  };

  const d = data.daily;
  const daily: DailyForecast[] = (d.time ?? []).map(
    (date: string, i: number) => ({
      date,
      weatherCode: d.weather_code?.[i] ?? 0,
      tempMax: d.temperature_2m_max?.[i] ?? 0,
      tempMin: d.temperature_2m_min?.[i] ?? 0,
      precipitationSum: d.precipitation_sum?.[i] ?? 0,
      windSpeedMax: d.wind_speed_10m_max?.[i] ?? 0,
      uvIndexMax: d.uv_index_max?.[i] ?? 0,
    }),
  );

  return { current, daily };
}

function formatDateYYYYMMDD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

export async function fetchNasaPowerData(
  latitude: number,
  longitude: number,
): Promise<NasaPowerData> {
  const endDate = new Date();
  endDate.setDate(endDate.getDate() - 2);
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 29);

  const start = formatDateYYYYMMDD(startDate);
  const end = formatDateYYYYMMDD(endDate);

  const url = [
    "https://power.larc.nasa.gov/api/temporal/daily/point",
    "?parameters=ALLSKY_SFC_SW_DWN,T2M,WS10M,RH2M,PRECTOTCORR",
    "&community=RE",
    `&longitude=${longitude}&latitude=${latitude}`,
    `&start=${start}&end=${end}`,
    "&format=JSON",
  ].join("");

  const res = await fetch(url);
  if (!res.ok) throw new Error(`NASA POWER API failed: ${res.statusText}`);
  const data = await res.json();

  const params = data?.properties?.parameter;
  if (!params) throw new Error("Unexpected NASA POWER response structure");

  const avg = (values: number[]) => {
    const valid = values.filter((v) => v > -900);
    return valid.length > 0
      ? valid.reduce((a, b) => a + b, 0) / valid.length
      : 0;
  };

  const solarValues = Object.values(params.ALLSKY_SFC_SW_DWN ?? {}) as number[];
  const t2mValues = Object.values(params.T2M ?? {}) as number[];
  const ws10mValues = Object.values(params.WS10M ?? {}) as number[];
  const rh2mValues = Object.values(params.RH2M ?? {}) as number[];
  const precipValues = Object.values(params.PRECTOTCORR ?? {}) as number[];

  return {
    avgSolarRadiation: avg(solarValues),
    avgTemperature: avg(t2mValues),
    avgWindSpeed: avg(ws10mValues),
    avgHumidity: avg(rh2mValues),
    avgPrecipitation: avg(precipValues),
  };
}
