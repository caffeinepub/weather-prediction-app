import { WeatherCondition } from "../backend";

export interface OpenMeteoWeatherData {
  city: string;
  latitude: number;
  longitude: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: WeatherCondition;
  dataSource: "openMeteo";
}

function mapWeatherCodeToCondition(code: number): WeatherCondition {
  if (code <= 1) return WeatherCondition.sunny;
  if (code <= 3) return WeatherCondition.cloudy;
  if ((code >= 45 && code <= 67) || (code >= 80 && code <= 82))
    return WeatherCondition.rainy;
  if (code >= 83 && code <= 99) return WeatherCondition.stormy;
  if (code >= 71 && code <= 77) return WeatherCondition.snowy;
  // Fallback mapping for remaining codes
  if (code >= 51 && code <= 67) return WeatherCondition.rainy;
  return WeatherCondition.cloudy;
}

export async function fetchWeatherData(
  cityName: string,
): Promise<OpenMeteoWeatherData> {
  // Step 1: Geocode the city name
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
  const geoResponse = await fetch(geoUrl);
  if (!geoResponse.ok) {
    throw new Error(`Geocoding failed: ${geoResponse.statusText}`);
  }
  const geoData = await geoResponse.json();
  if (!geoData.results || geoData.results.length === 0) {
    throw new Error(
      `City "${cityName}" not found. Please check the spelling and try again.`,
    );
  }

  const { latitude, longitude, name } = geoData.results[0];

  // Step 2: Fetch current weather from Open-Meteo
  const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=kmh&timezone=auto`;
  const forecastResponse = await fetch(forecastUrl);
  if (!forecastResponse.ok) {
    throw new Error(`Weather fetch failed: ${forecastResponse.statusText}`);
  }
  const forecastData = await forecastResponse.json();

  const current = forecastData.current;
  if (!current) {
    throw new Error("No current weather data returned from Open-Meteo.");
  }

  const temperature: number = current.temperature_2m ?? 0;
  const humidity: number = current.relative_humidity_2m ?? 0;
  const windSpeed: number = current.wind_speed_10m ?? 0;
  const weatherCode: number = current.weather_code ?? 0;
  const condition = mapWeatherCodeToCondition(weatherCode);

  return {
    city: name,
    latitude,
    longitude,
    temperature,
    humidity,
    windSpeed,
    condition,
    dataSource: "openMeteo",
  };
}
