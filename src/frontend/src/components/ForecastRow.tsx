import { CloudRain, Wind } from "lucide-react";
import { motion } from "motion/react";
import type { DailyForecast } from "../services/weatherApiService";
import { getUvLabel, getWmoMeta } from "../utils/weatherUtils";

interface ForecastRowProps {
  daily: DailyForecast[];
}

const ITEM_OCIDS = [
  "forecast.item.1",
  "forecast.item.2",
  "forecast.item.3",
  "forecast.item.4",
  "forecast.item.5",
  "forecast.item.6",
  "forecast.item.7",
];

export function ForecastRow({ daily }: ForecastRowProps) {
  return (
    <div>
      <h3 className="font-display font-bold text-lg text-foreground mb-3 flex items-center gap-2">
        <span className="text-xl">📅</span>
        7-Day Forecast
      </h3>
      <div
        data-ocid="forecast.list"
        className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2"
      >
        {daily.map((day, idx) => {
          const meta = getWmoMeta(day.weatherCode);
          const uvMeta = getUvLabel(day.uvIndexMax);
          const date = new Date(`${day.date}T00:00:00`);
          const weekday = date.toLocaleDateString("en-US", {
            weekday: "short",
          });
          const dayNum = date.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
          });
          const isToday = idx === 0;

          return (
            <motion.div
              key={day.date}
              data-ocid={ITEM_OCIDS[idx] ?? `forecast.item.${idx + 1}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className={`glass-card rounded-xl p-3 flex flex-col items-center gap-1.5 relative transition-all duration-200 hover:scale-[1.03] hover:shadow-glow ${
                isToday ? "ring-1 ring-primary/40" : ""
              }`}
            >
              {isToday && (
                <span className="absolute top-1.5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-primary tracking-wider uppercase">
                  Today
                </span>
              )}
              <p
                className={`text-[11px] font-semibold ${isToday ? "text-primary" : "text-muted-foreground"} ${isToday ? "mt-3" : ""}`}
              >
                {weekday}
              </p>
              <p className="text-[9px] text-muted-foreground/70">{dayNum}</p>
              <div className="text-3xl my-1">{meta.emoji}</div>
              <p className="text-[10px] text-muted-foreground text-center leading-tight">
                {meta.label}
              </p>
              <div className="flex items-center gap-1">
                <span className="text-sm font-bold text-foreground">
                  {Math.round(day.tempMax)}°
                </span>
                <span className="text-xs text-muted-foreground">
                  {Math.round(day.tempMin)}°
                </span>
              </div>
              {day.precipitationSum > 0 && (
                <div className="flex items-center gap-0.5 text-[10px] text-sky-400">
                  <CloudRain className="w-3 h-3" />
                  <span>{day.precipitationSum.toFixed(1)}</span>
                </div>
              )}
              <div className="flex items-center gap-0.5 text-[10px] text-muted-foreground/70">
                <Wind className="w-3 h-3" />
                <span>{Math.round(day.windSpeedMax)}</span>
              </div>
              <div className={`text-[9px] font-medium ${uvMeta.color}`}>
                UV {day.uvIndexMax.toFixed(1)}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
