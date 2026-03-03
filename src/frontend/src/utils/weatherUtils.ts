// WMO Weather Code mappings and utility functions

export interface WmoMeta {
  label: string;
  emoji: string;
  description: string;
}

export function getWmoMeta(code: number): WmoMeta {
  if (code === 0)
    return { label: "Clear Sky", emoji: "☀️", description: "Clear sky" };
  if (code <= 3)
    return {
      label: "Partly Cloudy",
      emoji: "⛅",
      description: "Mainly clear to overcast",
    };
  if (code === 45 || code === 48)
    return { label: "Foggy", emoji: "🌫️", description: "Fog or icy fog" };
  if (code >= 51 && code <= 55)
    return {
      label: "Drizzle",
      emoji: "🌦️",
      description: "Light to heavy drizzle",
    };
  if (code >= 61 && code <= 65)
    return { label: "Rainy", emoji: "🌧️", description: "Slight to heavy rain" };
  if (code >= 71 && code <= 75)
    return {
      label: "Snowy",
      emoji: "❄️",
      description: "Slight to heavy snowfall",
    };
  if (code === 77)
    return { label: "Snow Grains", emoji: "🌨️", description: "Snow grains" };
  if (code >= 80 && code <= 82)
    return {
      label: "Rain Showers",
      emoji: "🌦️",
      description: "Slight to violent rain showers",
    };
  if (code === 85 || code === 86)
    return {
      label: "Snow Showers",
      emoji: "🌨️",
      description: "Slight or heavy snow showers",
    };
  if (code === 95)
    return {
      label: "Thunderstorm",
      emoji: "⛈️",
      description: "Slight or moderate thunderstorm",
    };
  if (code === 96 || code === 99)
    return {
      label: "Thunderstorm",
      emoji: "⛈️",
      description: "Thunderstorm with hail",
    };
  return { label: "Unknown", emoji: "🌡️", description: `Weather code ${code}` };
}

export function formatDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatShortDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function windDirectionLabel(degrees: number): string {
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return directions[Math.round(degrees / 45) % 8];
}

export function getUvLabel(uv: number): { label: string; color: string } {
  if (uv <= 2) return { label: "Low", color: "text-emerald-400" };
  if (uv <= 5) return { label: "Moderate", color: "text-yellow-400" };
  if (uv <= 7) return { label: "High", color: "text-orange-400" };
  if (uv <= 10) return { label: "Very High", color: "text-red-400" };
  return { label: "Extreme", color: "text-purple-400" };
}

export function getSolarLabel(avgSolar: number): {
  label: string;
  color: string;
} {
  if (avgSolar < 3) return { label: "Low", color: "text-sky-400" };
  if (avgSolar <= 6) return { label: "Medium", color: "text-amber-400" };
  return { label: "High", color: "text-orange-400" };
}

export function getAtmosphericStability(windSpeed: number): {
  label: string;
  color: string;
  icon: string;
} {
  if (windSpeed < 5)
    return { label: "Stable", color: "text-emerald-400", icon: "🟢" };
  if (windSpeed <= 10)
    return { label: "Variable", color: "text-amber-400", icon: "🟡" };
  return { label: "Unstable", color: "text-red-400", icon: "🔴" };
}

export function computeConfidenceScore(
  forecastTemp: number,
  nasaAvgTemp: number,
  forecastPrecip: number,
  nasaAvgPrecip: number,
  forecastWind: number,
  nasaAvgWind: number,
): number {
  // Temperature match (closer = higher confidence)
  const tempDiff = Math.abs(forecastTemp - nasaAvgTemp);
  const tempScore = Math.max(0, 100 - tempDiff * 4);

  // Precipitation consistency
  const precipDiff = Math.abs(forecastPrecip - nasaAvgPrecip);
  const precipScore = Math.max(0, 100 - precipDiff * 10);

  // Wind similarity
  const windDiff = Math.abs(forecastWind - nasaAvgWind);
  const windScore = Math.max(0, 100 - windDiff * 5);

  return Math.round(tempScore * 0.5 + precipScore * 0.3 + windScore * 0.2);
}

export function generatePredictionSummary(
  confidence: number,
  weatherCode: number,
  stability: string,
  forecastTemp: number,
  nasaAvgTemp: number,
): string {
  const meta = getWmoMeta(weatherCode);
  const tempDiff = forecastTemp - nasaAvgTemp;
  const tempTrend =
    tempDiff > 2
      ? "warmer than usual"
      : tempDiff < -2
        ? "cooler than usual"
        : "close to historical averages";

  if (confidence >= 75) {
    return `Conditions align strongly with historical patterns. Temperatures are ${tempTrend}. Expect continued ${meta.label.toLowerCase()} conditions with ${stability.toLowerCase()} atmospheric dynamics.`;
  }
  if (confidence >= 50) {
    return `Moderate agreement with historical baselines. Temperatures appear ${tempTrend}. ${meta.label} conditions are possible but some variability is expected.`;
  }
  return `Current conditions diverge from historical norms. Temperatures are ${tempTrend}. Unusual ${meta.label.toLowerCase()} patterns may indicate a transitional weather system.`;
}
