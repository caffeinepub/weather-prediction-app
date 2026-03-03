import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Calendar, Droplets, Pencil, Trash2, Wind } from "lucide-react";
import { useState } from "react";
import { DataSource, type WeatherPrediction } from "../backend";
import { useDeletePrediction } from "../hooks/useQueries";
import { getConditionMeta } from "../types/weather";

interface WeatherCardProps {
  prediction: WeatherPrediction;
  onEdit: (prediction: WeatherPrediction) => void;
}

function DataSourceBadge({ source }: { source: DataSource }) {
  const labelMap: Record<DataSource, string> = {
    [DataSource.nasaPower]: "NASA POWER",
    [DataSource.openMeteo]: "Open-Meteo",
  };
  const label = labelMap[source] ?? "Manual";

  const isNasa = source === DataSource.nasaPower;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide border ${
        isNasa
          ? "bg-sky-cyan/10 border-sky-cyan/30 text-sky-cyan"
          : "bg-sky-teal/10 border-sky-teal/30 text-sky-teal"
      }`}
    >
      {isNasa ? "🛰" : "🌐"} {label}
    </span>
  );
}

export function WeatherCard({ prediction, onEdit }: WeatherCardProps) {
  const deleteMutation = useDeletePrediction();
  const meta = getConditionMeta(prediction.condition);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteMutation.mutateAsync(prediction.id);
    } finally {
      setIsDeleting(false);
    }
  };

  const formattedDate = (() => {
    try {
      return new Date(prediction.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return prediction.date;
    }
  })();

  return (
    <article className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col gap-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-lg text-foreground truncate leading-tight">
            {prediction.city}
          </h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="text-xs text-muted-foreground">
                {formattedDate}
              </span>
            </div>
            <DataSourceBadge source={prediction.source} />
          </div>
        </div>
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${meta.bgClass} shrink-0`}
        >
          <span className="text-lg leading-none">{meta.emoji}</span>
          <span className={`text-xs font-medium ${meta.colorClass}`}>
            {meta.label}
          </span>
        </div>
      </div>

      {/* Temperature - Hero stat */}
      <div className="flex items-end gap-1">
        <span className="font-display font-bold text-5xl gradient-text leading-none">
          {prediction.temperature > 0 ? "+" : ""}
          {Math.round(prediction.temperature)}
        </span>
        <span className="font-display font-medium text-2xl text-muted-foreground mb-1">
          °C
        </span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
          <Droplets className="w-4 h-4 text-sky-cyan shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground leading-none mb-0.5">
              Humidity
            </p>
            <p className="text-sm font-semibold text-foreground">
              {prediction.humidity.toString()}%
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
          <Wind className="w-4 h-4 text-sky-teal shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground leading-none mb-0.5">
              Wind
            </p>
            <p className="text-sm font-semibold text-foreground">
              {prediction.windSpeed} km/h
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1 border-t border-white/10">
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 h-8 text-xs text-muted-foreground hover:text-foreground hover:bg-white/10"
          onClick={() => onEdit(prediction)}
        >
          <Pencil className="w-3.5 h-3.5 mr-1.5" />
          Edit
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
              disabled={isDeleting}
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              {isDeleting ? "Deleting…" : "Delete"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="glass-card border-border">
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display">
                Delete Prediction?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground">
                This will permanently remove the weather prediction for{" "}
                <strong className="text-foreground">{prediction.city}</strong>.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="bg-white/10 border-white/20 hover:bg-white/15">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive/80 hover:bg-destructive text-destructive-foreground"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </article>
  );
}
