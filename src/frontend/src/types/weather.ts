import { WeatherCondition } from "../backend";

export { WeatherCondition };

export interface WeatherConditionMeta {
  emoji: string;
  label: string;
  colorClass: string;
  bgClass: string;
}

export const CONDITION_META: Record<WeatherCondition, WeatherConditionMeta> = {
  [WeatherCondition.sunny]: {
    emoji: "☀️",
    label: "Sunny",
    colorClass: "text-sky-amber",
    bgClass: "bg-amber-500/10",
  },
  [WeatherCondition.cloudy]: {
    emoji: "☁️",
    label: "Cloudy",
    colorClass: "text-muted-foreground",
    bgClass: "bg-slate-500/10",
  },
  [WeatherCondition.rainy]: {
    emoji: "🌧️",
    label: "Rainy",
    colorClass: "text-sky-cyan",
    bgClass: "bg-blue-500/10",
  },
  [WeatherCondition.stormy]: {
    emoji: "⛈️",
    label: "Stormy",
    colorClass: "text-purple-400",
    bgClass: "bg-purple-500/10",
  },
  [WeatherCondition.snowy]: {
    emoji: "❄️",
    label: "Snowy",
    colorClass: "text-sky-teal",
    bgClass: "bg-teal-500/10",
  },
};

export function getConditionMeta(
  condition: WeatherCondition,
): WeatherConditionMeta {
  return CONDITION_META[condition] ?? CONDITION_META[WeatherCondition.sunny];
}
