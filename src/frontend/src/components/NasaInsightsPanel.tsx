import { CloudRain, Droplets, Sun, Thermometer, Wind } from "lucide-react";
import { motion } from "motion/react";
import type { NasaPowerData } from "../services/weatherApiService";
import { getSolarLabel } from "../utils/weatherUtils";

interface NasaInsightsPanelProps {
  data: NasaPowerData;
}

interface MetricRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subLabel?: string;
  subColor?: string;
  bar?: number; // 0-100
  barColor?: string;
}

function MetricRow({
  icon,
  label,
  value,
  subLabel,
  subColor,
  bar,
  barColor,
}: MetricRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-primary/70">{icon}</div>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground tabular-nums">
            {value}
          </span>
          {subLabel && (
            <span
              className={`text-xs font-medium px-1.5 py-0.5 rounded-full bg-white/8 ${subColor ?? "text-muted-foreground"}`}
            >
              {subLabel}
            </span>
          )}
        </div>
      </div>
      {bar !== undefined && (
        <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, bar)}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={`h-full rounded-full ${barColor ?? "bg-primary"}`}
          />
        </div>
      )}
    </div>
  );
}

export function NasaInsightsPanel({ data }: NasaInsightsPanelProps) {
  const solarLabel = getSolarLabel(data.avgSolarRadiation);

  return (
    <motion.div
      data-ocid="nasa.panel"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="rounded-2xl p-5 border relative overflow-hidden"
      style={{
        background: "oklch(0.17 0.04 250 / 0.7)",
        borderColor: "oklch(0.45 0.1 220 / 0.3)",
        backdropFilter: "blur(16px)",
      }}
    >
      {/* Glow accent */}
      <div
        className="absolute top-0 left-0 w-full h-1 rounded-t-2xl"
        style={{
          background:
            "linear-gradient(90deg, oklch(0.72 0.15 200 / 0.6), oklch(0.65 0.18 145 / 0.6))",
        }}
      />

      {/* Header */}
      <div className="flex items-center gap-2.5 mb-5">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
          style={{
            background: "oklch(0.72 0.15 200 / 0.15)",
            border: "1px solid oklch(0.72 0.15 200 / 0.3)",
          }}
        >
          🛰
        </div>
        <div>
          <h3 className="font-display font-bold text-base text-foreground">
            NASA POWER Analysis
          </h3>
          <p className="text-xs text-muted-foreground">
            30-day historical baseline
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <MetricRow
          icon={<Sun className="w-4 h-4" />}
          label="Avg Solar Radiation"
          value={`${data.avgSolarRadiation.toFixed(2)} kWh/m²/day`}
          subLabel={solarLabel.label}
          subColor={solarLabel.color}
          bar={(data.avgSolarRadiation / 10) * 100}
          barColor="bg-amber-400"
        />
        <MetricRow
          icon={<Thermometer className="w-4 h-4" />}
          label="Avg Temperature"
          value={`${data.avgTemperature.toFixed(1)}°C`}
          bar={Math.max(0, ((data.avgTemperature + 30) / 80) * 100)}
          barColor="bg-orange-400"
        />
        <MetricRow
          icon={<Wind className="w-4 h-4" />}
          label="Avg Wind Speed"
          value={`${data.avgWindSpeed.toFixed(1)} m/s`}
          bar={Math.min(100, (data.avgWindSpeed / 20) * 100)}
          barColor="bg-teal-400"
        />
        <MetricRow
          icon={<Droplets className="w-4 h-4" />}
          label="Avg Humidity"
          value={`${data.avgHumidity.toFixed(1)}%`}
          bar={data.avgHumidity}
          barColor="bg-sky-400"
        />
        <MetricRow
          icon={<CloudRain className="w-4 h-4" />}
          label="Avg Precipitation"
          value={`${data.avgPrecipitation.toFixed(2)} mm/day`}
          bar={Math.min(100, data.avgPrecipitation * 20)}
          barColor="bg-blue-400"
        />
      </div>

      {/* Attribution */}
      <p className="text-[10px] text-muted-foreground/60 mt-4 text-right">
        Data: NASA POWER Project · power.larc.nasa.gov
      </p>
    </motion.div>
  );
}
