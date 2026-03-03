import { Button } from "@/components/ui/button";
import {
  BookmarkPlus,
  Cloud,
  Droplets,
  Eye,
  Gauge,
  Loader2,
  Thermometer,
  Wind,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { DataSource, WeatherCondition } from "../backend";
import { useAddPrediction } from "../hooks/useQueries";
import type { OpenMeteoData } from "../services/weatherApiService";
import {
  getUvLabel,
  getWmoMeta,
  windDirectionLabel,
} from "../utils/weatherUtils";

function mapCodeToCondition(code: number): WeatherCondition {
  if (code === 0 || code === 1) return WeatherCondition.sunny;
  if (code <= 3) return WeatherCondition.cloudy;
  if (code === 45 || code === 48) return WeatherCondition.cloudy;
  if (code >= 51 && code <= 67) return WeatherCondition.rainy;
  if (code >= 71 && code <= 77) return WeatherCondition.snowy;
  if (code >= 80 && code <= 82) return WeatherCondition.rainy;
  if (code === 85 || code === 86) return WeatherCondition.snowy;
  if (code >= 95) return WeatherCondition.stormy;
  return WeatherCondition.cloudy;
}

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color?: string;
}

function StatItem({ icon, label, value, color }: StatItemProps) {
  return (
    <div className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-2.5">
      <div className={`shrink-0 ${color ?? "text-primary"}`}>{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground leading-none mb-0.5">
          {label}
        </p>
        <p className="text-sm font-semibold text-foreground">{value}</p>
      </div>
    </div>
  );
}

interface CurrentWeatherCardProps {
  data: OpenMeteoData;
  nasaSource?: boolean;
}

export function CurrentWeatherCard({
  data,
  nasaSource,
}: CurrentWeatherCardProps) {
  const { current, city, country } = data;
  const meta = getWmoMeta(current.weatherCode);
  const uvMeta = getUvLabel(current.uvIndex);
  const addMutation = useAddPrediction();
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await addMutation.mutateAsync({
        id: crypto.randomUUID(),
        city,
        latitude: data.latitude,
        longitude: data.longitude,
        temperature: current.temperature,
        condition: mapCodeToCondition(current.weatherCode),
        date: new Date().toISOString().split("T")[0],
        humidity: BigInt(Math.round(current.humidity)),
        windSpeed: current.windSpeed,
        source: nasaSource ? DataSource.nasaPower : DataSource.openMeteo,
      });
      toast.success(`Prediction for ${city} saved!`);
    } catch {
      toast.error("Failed to save prediction");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.article
      data-ocid="current.card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card rounded-2xl p-6 relative overflow-hidden"
    >
      {/* Decorative glow */}
      <div
        className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl pointer-events-none"
        style={{ background: "oklch(0.72 0.15 200 / 0.08)" }}
      />

      {/* Header row */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display font-bold text-2xl text-foreground leading-tight">
            {city}
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">{country}</p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/15 border border-primary/25 text-primary font-medium">
              {nasaSource ? "🛰 NASA + Open-Meteo" : "🌐 Open-Meteo Live"}
            </span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-6xl leading-none mb-1">{meta.emoji}</div>
          <p className="text-sm font-medium text-foreground/80">{meta.label}</p>
        </div>
      </div>

      {/* Temperature hero */}
      <div className="flex items-end gap-3 mb-6">
        <span className="font-display font-black text-7xl gradient-text leading-none tabular-nums">
          {Math.round(current.temperature)}
        </span>
        <div className="mb-2">
          <span className="font-display text-3xl text-muted-foreground">
            °C
          </span>
          <div className="flex items-center gap-1 mt-1 text-muted-foreground text-sm">
            <Thermometer className="w-3.5 h-3.5" />
            <span>Feels {Math.round(current.feelsLike)}°C</span>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5">
        <StatItem
          icon={<Droplets className="w-4 h-4" />}
          label="Humidity"
          value={`${Math.round(current.humidity)}%`}
          color="text-sky-400"
        />
        <StatItem
          icon={<Wind className="w-4 h-4" />}
          label="Wind"
          value={`${Math.round(current.windSpeed)} km/h ${windDirectionLabel(current.windDirection)}`}
          color="text-teal-400"
        />
        <StatItem
          icon={<Cloud className="w-4 h-4" />}
          label="Cloud Cover"
          value={`${Math.round(current.cloudCover)}%`}
          color="text-slate-300"
        />
        <StatItem
          icon={<Gauge className="w-4 h-4" />}
          label="Precipitation"
          value={`${current.precipitation.toFixed(1)} mm`}
          color="text-blue-400"
        />
        <StatItem
          icon={<Eye className="w-4 h-4" />}
          label="UV Index"
          value={`${current.uvIndex.toFixed(1)} · ${uvMeta.label}`}
          color={uvMeta.color}
        />
      </div>

      {/* Save button */}
      <Button
        data-ocid="current.save_button"
        onClick={handleSave}
        disabled={saving || addMutation.isPending}
        className="w-full h-10 bg-accent/20 hover:bg-accent/30 border border-accent/30 text-accent-foreground font-semibold rounded-xl transition-all"
      >
        {saving ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <BookmarkPlus className="w-4 h-4 mr-2" />
        )}
        {saving ? "Saving…" : "Save Prediction"}
      </Button>
    </motion.article>
  );
}
