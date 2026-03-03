import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Satellite } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  DataSource,
  WeatherCondition,
  type WeatherPrediction,
} from "../backend";
import {
  type AddPredictionInput,
  useAddPrediction,
  useUpdatePrediction,
} from "../hooks/useQueries";
import {
  computeRefinedPrediction,
  fetchNASAHistoricalData,
} from "../services/nasaWeatherService";
import { fetchWeatherData } from "../services/weatherDataService";
import { CONDITION_META } from "../types/weather";

interface FormValues {
  city: string;
  temperature: string;
  condition: WeatherCondition;
  date: string;
  humidity: string;
  windSpeed: string;
}

interface PredictionFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editPrediction?: WeatherPrediction | null;
}

export function PredictionFormModal({
  open,
  onOpenChange,
  editPrediction,
}: PredictionFormModalProps) {
  const addMutation = useAddPrediction();
  const updateMutation = useUpdatePrediction();
  const isEditing = !!editPrediction;

  const [isFetchingLive, setIsFetchingLive] = useState(false);
  const [fetchedMeta, setFetchedMeta] = useState<{
    latitude: number;
    longitude: number;
    source: DataSource;
  }>({
    latitude: editPrediction?.latitude ?? 0,
    longitude: editPrediction?.longitude ?? 0,
    source: editPrediction?.source ?? DataSource.nasaPower,
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      city: "",
      temperature: "",
      condition: WeatherCondition.sunny,
      date: new Date().toISOString().split("T")[0],
      humidity: "",
      windSpeed: "",
    },
  });

  const conditionValue = watch("condition");

  // biome-ignore lint/correctness/useExhaustiveDependencies: open intentionally resets form when modal closes
  useEffect(() => {
    if (editPrediction) {
      setValue("city", editPrediction.city);
      setValue("temperature", String(editPrediction.temperature));
      setValue("condition", editPrediction.condition);
      setValue("date", editPrediction.date);
      setValue("humidity", String(editPrediction.humidity));
      setValue("windSpeed", String(editPrediction.windSpeed));
      setFetchedMeta({
        latitude: editPrediction.latitude,
        longitude: editPrediction.longitude,
        source: editPrediction.source,
      });
    } else {
      reset({
        city: "",
        temperature: "",
        condition: WeatherCondition.sunny,
        date: new Date().toISOString().split("T")[0],
        humidity: "",
        windSpeed: "",
      });
      setFetchedMeta({
        latitude: 0,
        longitude: 0,
        source: DataSource.nasaPower,
      });
    }
  }, [editPrediction, open, reset, setValue]);

  const handleFetchLiveData = async () => {
    const cityInput = watch("city").trim();
    if (!cityInput) {
      toast.error("Please enter a city name first.");
      return;
    }

    setIsFetchingLive(true);
    try {
      // Step 1: Fetch current weather from Open-Meteo
      const openMeteoData = await fetchWeatherData(cityInput);

      // Step 2: Try to fetch NASA POWER historical data and blend
      let finalData: {
        temperature: number;
        humidity: number;
        windSpeed: number;
        condition: WeatherCondition;
        latitude: number;
        longitude: number;
        city: string;
        source: DataSource;
      };

      try {
        const nasaBaseline = await fetchNASAHistoricalData(
          openMeteoData.latitude,
          openMeteoData.longitude,
        );
        const refined = computeRefinedPrediction(openMeteoData, nasaBaseline);
        finalData = {
          temperature: refined.temperature,
          humidity: refined.humidity,
          windSpeed: refined.windSpeed,
          condition: refined.condition,
          latitude: refined.latitude,
          longitude: refined.longitude,
          city: refined.city,
          source: DataSource.nasaPower,
        };
        toast.success("Data fetched using NASA POWER + Open-Meteo blend!");
      } catch {
        // NASA failed — fall back to Open-Meteo only
        finalData = {
          temperature: openMeteoData.temperature,
          humidity: openMeteoData.humidity,
          windSpeed: openMeteoData.windSpeed,
          condition: openMeteoData.condition,
          latitude: openMeteoData.latitude,
          longitude: openMeteoData.longitude,
          city: openMeteoData.city,
          source: DataSource.openMeteo,
        };
        toast.success("Data fetched from Open-Meteo (NASA POWER unavailable).");
      }

      // Auto-fill form fields
      setValue("city", finalData.city);
      setValue("temperature", String(finalData.temperature));
      setValue("condition", finalData.condition);
      setValue("date", new Date().toISOString().split("T")[0]);
      setValue("humidity", String(finalData.humidity));
      setValue("windSpeed", String(finalData.windSpeed));

      setFetchedMeta({
        latitude: finalData.latitude,
        longitude: finalData.longitude,
        source: finalData.source,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to fetch live weather data.";
      toast.error(message);
    } finally {
      setIsFetchingLive(false);
    }
  };

  const onSubmit = async (data: FormValues) => {
    const input: AddPredictionInput = {
      id: editPrediction?.id ?? crypto.randomUUID(),
      city: data.city.trim(),
      latitude: fetchedMeta.latitude,
      longitude: fetchedMeta.longitude,
      temperature: Number.parseFloat(data.temperature),
      condition: data.condition,
      date: data.date,
      humidity: BigInt(Math.round(Number.parseFloat(data.humidity))),
      windSpeed: Number.parseFloat(data.windSpeed),
      source: fetchedMeta.source,
    };

    try {
      if (isEditing) {
        await updateMutation.mutateAsync(input);
      } else {
        await addMutation.mutateAsync(input);
      }
      onOpenChange(false);
      reset();
    } catch (err) {
      console.error("Failed to save prediction:", err);
    }
  };

  const isPending = addMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-border sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {isEditing ? "Edit Prediction" : "Add Weather Prediction"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {isEditing
              ? "Update the weather prediction details below."
              : 'Enter a city and click "Fetch Live Data" to auto-fill with NASA & Open-Meteo data.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          {/* City + Fetch Live Data */}
          <div className="space-y-1.5">
            <Label
              htmlFor="city"
              className="text-sm font-medium text-foreground"
            >
              City
            </Label>
            <div className="flex gap-2">
              <Input
                id="city"
                placeholder="e.g. New York"
                className="bg-white/5 border-white/20 focus:border-primary placeholder:text-muted-foreground flex-1"
                {...register("city", { required: "City is required" })}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleFetchLiveData}
                disabled={isFetchingLive || isPending}
                className="shrink-0 border-sky-cyan/40 text-sky-cyan hover:bg-sky-cyan/10 hover:text-sky-cyan hover:border-sky-cyan/60 px-3 h-10 text-xs font-semibold whitespace-nowrap"
                title="Fetch live weather data from NASA POWER & Open-Meteo"
              >
                {isFetchingLive ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Satellite className="w-3.5 h-3.5" />
                )}
                <span className="ml-1.5">
                  {isFetchingLive ? "Fetching…" : "Live Data"}
                </span>
              </Button>
            </div>
            {errors.city && (
              <p className="text-xs text-destructive">{errors.city.message}</p>
            )}
            {isFetchingLive && (
              <p className="text-xs text-sky-cyan/80 flex items-center gap-1.5">
                <Loader2 className="w-3 h-3 animate-spin" />
                Querying Open-Meteo &amp; NASA POWER APIs…
              </p>
            )}
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <Label
              htmlFor="date"
              className="text-sm font-medium text-foreground"
            >
              Date
            </Label>
            <Input
              id="date"
              type="date"
              className="bg-white/5 border-white/20 focus:border-primary text-foreground [color-scheme:dark]"
              {...register("date", { required: "Date is required" })}
            />
            {errors.date && (
              <p className="text-xs text-destructive">{errors.date.message}</p>
            )}
          </div>

          {/* Condition */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-foreground">
              Condition
            </Label>
            <Select
              value={conditionValue}
              onValueChange={(val) =>
                setValue("condition", val as WeatherCondition)
              }
            >
              <SelectTrigger className="bg-white/5 border-white/20 focus:border-primary">
                <SelectValue placeholder="Select condition" />
              </SelectTrigger>
              <SelectContent className="glass-card border-border">
                {Object.entries(CONDITION_META).map(([key, meta]) => (
                  <SelectItem
                    key={key}
                    value={key}
                    className="focus:bg-white/10"
                  >
                    <span className="flex items-center gap-2">
                      <span>{meta.emoji}</span>
                      <span>{meta.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Temperature & Humidity row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label
                htmlFor="temperature"
                className="text-sm font-medium text-foreground"
              >
                Temp (°C)
              </Label>
              <Input
                id="temperature"
                type="number"
                step="0.1"
                placeholder="e.g. 22"
                className="bg-white/5 border-white/20 focus:border-primary placeholder:text-muted-foreground"
                {...register("temperature", {
                  required: "Required",
                  validate: (v) =>
                    !Number.isNaN(Number.parseFloat(v)) || "Must be a number",
                })}
              />
              {errors.temperature && (
                <p className="text-xs text-destructive">
                  {errors.temperature.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="humidity"
                className="text-sm font-medium text-foreground"
              >
                Humidity (%)
              </Label>
              <Input
                id="humidity"
                type="number"
                min="0"
                max="100"
                placeholder="e.g. 65"
                className="bg-white/5 border-white/20 focus:border-primary placeholder:text-muted-foreground"
                {...register("humidity", {
                  required: "Required",
                  validate: (v) => {
                    const n = Number.parseFloat(v);
                    return (!Number.isNaN(n) && n >= 0 && n <= 100) || "0–100";
                  },
                })}
              />
              {errors.humidity && (
                <p className="text-xs text-destructive">
                  {errors.humidity.message}
                </p>
              )}
            </div>
          </div>

          {/* Wind Speed */}
          <div className="space-y-1.5">
            <Label
              htmlFor="windSpeed"
              className="text-sm font-medium text-foreground"
            >
              Wind Speed (km/h)
            </Label>
            <Input
              id="windSpeed"
              type="number"
              step="0.1"
              min="0"
              placeholder="e.g. 15"
              className="bg-white/5 border-white/20 focus:border-primary placeholder:text-muted-foreground"
              {...register("windSpeed", {
                required: "Required",
                validate: (v) =>
                  (!Number.isNaN(Number.parseFloat(v)) &&
                    Number.parseFloat(v) >= 0) ||
                  "Must be ≥ 0",
              })}
            />
            {errors.windSpeed && (
              <p className="text-xs text-destructive">
                {errors.windSpeed.message}
              </p>
            )}
          </div>

          {(addMutation.isError || updateMutation.isError) && (
            <p className="text-xs text-destructive bg-destructive/10 rounded-lg px-3 py-2">
              Failed to save prediction. Please try again.
            </p>
          )}

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="ghost"
              className="hover:bg-white/10"
              onClick={() => onOpenChange(false)}
              disabled={isPending || isFetchingLive}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || isFetchingLive}
              className="bg-primary/80 hover:bg-primary text-primary-foreground font-semibold"
            >
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Save Changes" : "Add Prediction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
