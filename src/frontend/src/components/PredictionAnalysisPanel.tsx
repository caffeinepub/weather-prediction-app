import { Brain, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import type {
  NasaPowerData,
  OpenMeteoData,
} from "../services/weatherApiService";
import {
  computeConfidenceScore,
  formatShortDate,
  generatePredictionSummary,
  getAtmosphericStability,
  getWmoMeta,
} from "../utils/weatherUtils";

interface PredictionAnalysisPanelProps {
  weatherData: OpenMeteoData;
  nasaData: NasaPowerData;
}

function ConfidenceMeter({ score }: { score: number }) {
  const color =
    score >= 75
      ? "from-emerald-400 to-teal-400"
      : score >= 50
        ? "from-amber-400 to-yellow-400"
        : "from-orange-400 to-red-400";

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm text-muted-foreground">Confidence Score</span>
        <span className="text-2xl font-display font-black gradient-text">
          {score}%
        </span>
      </div>
      <div className="h-2.5 bg-white/8 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
        />
      </div>
      <p className="text-[11px] text-muted-foreground">
        {score >= 75
          ? "High reliability — strong historical correlation"
          : score >= 50
            ? "Moderate reliability — some variability expected"
            : "Low reliability — unusual conditions detected"}
      </p>
    </div>
  );
}

export function PredictionAnalysisPanel({
  weatherData,
  nasaData,
}: PredictionAnalysisPanelProps) {
  const { current, daily } = weatherData;

  // Use daily[0] for forecasted precip/wind since current may be 0 at time of fetch
  const forecastPrecip = daily[0]?.precipitationSum ?? current.precipitation;

  const confidence = computeConfidenceScore(
    current.temperature,
    nasaData.avgTemperature,
    forecastPrecip,
    nasaData.avgPrecipitation,
    current.windSpeed / 3.6, // convert km/h to m/s for comparison with NASA m/s
    nasaData.avgWindSpeed,
  );

  const summary = generatePredictionSummary(
    confidence,
    current.weatherCode,
    getAtmosphericStability(current.windSpeed / 3.6).label,
    current.temperature,
    nasaData.avgTemperature,
  );

  const stability = getAtmosphericStability(current.windSpeed / 3.6);

  // 3-day outlook
  const outlook = daily.slice(1, 4);

  return (
    <motion.div
      data-ocid="prediction.panel"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="rounded-2xl p-5 border relative overflow-hidden"
      style={{
        background: "oklch(0.16 0.05 265 / 0.7)",
        borderColor: "oklch(0.55 0.12 280 / 0.3)",
        backdropFilter: "blur(16px)",
      }}
    >
      {/* Accent top line */}
      <div
        className="absolute top-0 left-0 w-full h-1 rounded-t-2xl"
        style={{
          background:
            "linear-gradient(90deg, oklch(0.7 0.16 280 / 0.7), oklch(0.78 0.12 55 / 0.7))",
        }}
      />

      {/* Header */}
      <div className="flex items-center gap-2.5 mb-5">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            background: "oklch(0.7 0.16 280 / 0.15)",
            border: "1px solid oklch(0.7 0.16 280 / 0.3)",
          }}
        >
          <Brain className="w-4 h-4 text-violet-300" />
        </div>
        <div>
          <h3 className="font-display font-bold text-base text-foreground">
            Prediction Analysis
          </h3>
          <p className="text-xs text-muted-foreground">
            AI-assisted pattern recognition
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Confidence meter */}
        <ConfidenceMeter score={confidence} />

        {/* Summary */}
        <div className="rounded-xl p-3 bg-white/5 border border-white/8">
          <p className="text-sm text-foreground/85 leading-relaxed">
            {summary}
          </p>
        </div>

        {/* Atmospheric Stability */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/8">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Atmospheric Stability
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-base">{stability.icon}</span>
            <span className={`text-sm font-semibold ${stability.color}`}>
              {stability.label}
            </span>
          </div>
        </div>

        {/* 3-day outlook */}
        <div>
          <p className="text-xs text-muted-foreground font-medium mb-2 uppercase tracking-wider">
            3-Day Outlook
          </p>
          <div className="grid grid-cols-3 gap-2">
            {outlook.map((day) => {
              const meta = getWmoMeta(day.weatherCode);
              const date = new Date(`${day.date}T00:00:00`);
              const weekday = date.toLocaleDateString("en-US", {
                weekday: "short",
              });
              return (
                <div
                  key={day.date}
                  className="text-center rounded-xl bg-white/5 border border-white/8 p-2"
                >
                  <p className="text-[10px] text-muted-foreground mb-1">
                    {weekday}
                  </p>
                  <div className="text-xl mb-1">{meta.emoji}</div>
                  <p className="text-xs font-semibold text-foreground">
                    {Math.round(day.tempMax)}°
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {Math.round(day.tempMin)}°
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
