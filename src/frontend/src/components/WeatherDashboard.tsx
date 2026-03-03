import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, CloudSun, Loader2, Satellite } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import {
  type GeocodingResult,
  type NasaPowerData,
  type OpenMeteoData,
  fetchNasaPowerData,
  fetchOpenMeteoForecast,
} from "../services/weatherApiService";
import { CurrentWeatherCard } from "./CurrentWeatherCard";
import { ForecastRow } from "./ForecastRow";
import { NasaInsightsPanel } from "./NasaInsightsPanel";
import { PredictionAnalysisPanel } from "./PredictionAnalysisPanel";
import { SavedPredictions } from "./SavedPredictions";
import { SearchSection } from "./SearchSection";

interface WeatherState {
  weatherData: OpenMeteoData;
  nasaData: NasaPowerData | null;
  nasaError: string | null;
}

function LoadingSection() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1">
          <Skeleton className="h-80 rounded-2xl bg-white/8" />
        </div>
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-72 rounded-2xl bg-white/8" />
          <Skeleton className="h-72 rounded-2xl bg-white/8" />
        </div>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {["s1", "s2", "s3", "s4", "s5", "s6", "s7"].map((k) => (
          <Skeleton key={k} className="h-36 rounded-xl bg-white/8" />
        ))}
      </div>
    </div>
  );
}

// Default city on first load
const DEFAULT_CITIES = [
  {
    name: "New York",
    country: "United States",
    latitude: 40.7128,
    longitude: -74.006,
  },
  { name: "Tokyo", country: "Japan", latitude: 35.6762, longitude: 139.6503 },
  {
    name: "London",
    country: "United Kingdom",
    latitude: 51.5074,
    longitude: -0.1278,
  },
];

export function WeatherDashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [isNasaLoading, setIsNasaLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weatherState, setWeatherState] = useState<WeatherState | null>(null);
  const [selectedCity, setSelectedCity] = useState<GeocodingResult | null>(
    null,
  );

  const loadWeather = async (location: GeocodingResult) => {
    setIsLoading(true);
    setError(null);
    setSelectedCity(location);
    setWeatherState(null);

    try {
      // Fetch Open-Meteo forecast
      const { current, daily } = await fetchOpenMeteoForecast(
        location.latitude,
        location.longitude,
      );
      const weatherData: OpenMeteoData = {
        city: location.name,
        country: location.country,
        latitude: location.latitude,
        longitude: location.longitude,
        current,
        daily,
      };

      // Immediately show weather data
      setWeatherState({ weatherData, nasaData: null, nasaError: null });
      setIsLoading(false);
      setIsNasaLoading(true);

      // Then fetch NASA POWER data (can be slow)
      try {
        const nasaData = await fetchNasaPowerData(
          location.latitude,
          location.longitude,
        );
        setWeatherState((prev) => (prev ? { ...prev, nasaData } : null));
      } catch (nasaErr) {
        const msg =
          nasaErr instanceof Error
            ? nasaErr.message
            : "NASA POWER data unavailable";
        setWeatherState((prev) => (prev ? { ...prev, nasaError: msg } : null));
      } finally {
        setIsNasaLoading(false);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch weather data";
      setError(message);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen star-bg">
      {/* Hero Header */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl"
            style={{ background: "oklch(0.72 0.15 200 / 0.08)" }}
          />
          <div
            className="absolute top-8 right-1/4 w-64 h-64 rounded-full blur-3xl"
            style={{ background: "oklch(0.78 0.12 55 / 0.06)" }}
          />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
          {/* Eyebrow */}
          <div className="flex justify-center mb-5">
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium"
              style={{
                background: "oklch(0.72 0.15 200 / 0.1)",
                borderColor: "oklch(0.72 0.15 200 / 0.3)",
                color: "oklch(0.78 0.14 200)",
              }}
            >
              <Satellite className="w-3.5 h-3.5" />
              Powered by Open-Meteo & NASA POWER APIs
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-2">
            <div className="flex items-center justify-center gap-3 mb-3">
              <CloudSun className="w-10 h-10 text-sky-amber drop-shadow-lg" />
              <h1 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-white tracking-tight">
                Weather <span className="gradient-text">Prediction</span>
              </h1>
            </div>
            <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto">
              Real-time forecasts enriched with NASA satellite data and AI
              pattern analysis
            </p>
          </div>

          {/* Search */}
          <div className="mt-8">
            <SearchSection
              onLocationSelect={loadWeather}
              isLoading={isLoading}
            />
          </div>

          {/* Quick city buttons */}
          {!weatherState && !isLoading && (
            <div className="flex flex-wrap justify-center gap-2 mt-5">
              <p className="text-xs text-muted-foreground w-full text-center mb-1">
                Try a city:
              </p>
              {DEFAULT_CITIES.map((city) => (
                <button
                  type="button"
                  key={city.name}
                  onClick={() => loadWeather(city as GeocodingResult)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border transition-all hover:scale-[1.05]"
                  style={{
                    background: "oklch(0.22 0.03 255 / 0.6)",
                    borderColor: "oklch(0.45 0.08 220 / 0.35)",
                    color: "oklch(0.78 0.14 200)",
                  }}
                >
                  {city.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Loading state */}
        {isLoading && (
          <div data-ocid="search.loading_state">
            <div className="flex items-center gap-2 mb-6 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span>
                Fetching weather data for{" "}
                <span className="text-foreground font-medium">
                  {selectedCity?.name}
                </span>
                …
              </span>
            </div>
            <LoadingSection />
          </div>
        )}

        {/* Error state */}
        {error && !isLoading && (
          <motion.div
            data-ocid="search.error_state"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-6 flex items-start gap-4 border border-destructive/30"
          >
            <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground mb-1">
                Failed to load weather
              </p>
              <p className="text-sm text-muted-foreground mb-3">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => selectedCity && loadWeather(selectedCity)}
                className="border-white/20 hover:bg-white/10"
              >
                Try Again
              </Button>
            </div>
          </motion.div>
        )}

        {/* Weather data */}
        <AnimatePresence>
          {weatherState && !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              {/* Current Weather + NASA + Prediction */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Current Weather Card */}
                <div className="lg:col-span-1">
                  <CurrentWeatherCard
                    data={weatherState.weatherData}
                    nasaSource={!!weatherState.nasaData}
                  />
                </div>

                {/* NASA + Prediction side panels */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* NASA Panel */}
                  {isNasaLoading &&
                    !weatherState.nasaData &&
                    !weatherState.nasaError && (
                      <div
                        className="rounded-2xl p-5 border"
                        style={{
                          background: "oklch(0.17 0.04 250 / 0.7)",
                          borderColor: "oklch(0.45 0.1 220 / 0.3)",
                        }}
                      >
                        <div className="flex items-center gap-2.5 mb-4">
                          <Skeleton className="w-8 h-8 rounded-lg bg-white/10" />
                          <div className="space-y-1">
                            <Skeleton className="h-4 w-36 bg-white/10" />
                            <Skeleton className="h-3 w-24 bg-white/10" />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Loading NASA POWER satellite data…
                        </div>
                      </div>
                    )}

                  {weatherState.nasaError && !isNasaLoading && (
                    <div className="rounded-2xl p-5 border border-destructive/20 bg-destructive/5">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl">🛰</span>
                        <h3 className="font-semibold text-sm">
                          NASA POWER Unavailable
                        </h3>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {weatherState.nasaError}
                      </p>
                    </div>
                  )}

                  {weatherState.nasaData && (
                    <NasaInsightsPanel data={weatherState.nasaData} />
                  )}

                  {/* Prediction Panel - only if NASA data available */}
                  {weatherState.nasaData && (
                    <PredictionAnalysisPanel
                      weatherData={weatherState.weatherData}
                      nasaData={weatherState.nasaData}
                    />
                  )}

                  {/* Placeholder when NASA loading and no data yet */}
                  {isNasaLoading &&
                    !weatherState.nasaData &&
                    !weatherState.nasaError && (
                      <div
                        className="rounded-2xl p-5 border"
                        style={{
                          background: "oklch(0.16 0.05 265 / 0.7)",
                          borderColor: "oklch(0.55 0.12 280 / 0.3)",
                        }}
                      >
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          AI analysis loading after NASA data…
                        </div>
                      </div>
                    )}
                </div>
              </div>

              {/* 7-day forecast */}
              <ForecastRow daily={weatherState.weatherData.daily} />

              {/* Saved predictions */}
              <SavedPredictions />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state — no search yet */}
        {!weatherState && !isLoading && !error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-4"
          >
            {/* Saved predictions still visible */}
            <SavedPredictions />
          </motion.div>
        )}
      </main>
    </div>
  );
}
