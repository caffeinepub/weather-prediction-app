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
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, MapPin, Thermometer, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { DataSource, type WeatherCondition } from "../backend";
import { useDeletePrediction, useGetPredictions } from "../hooks/useQueries";
import { CONDITION_META } from "../types/weather";

const ITEM_OCIDS = [
  "saved.item.1",
  "saved.item.2",
  "saved.item.3",
  "saved.item.4",
  "saved.item.5",
];
const DELETE_OCIDS = [
  "saved.delete_button.1",
  "saved.delete_button.2",
  "saved.delete_button.3",
  "saved.delete_button.4",
  "saved.delete_button.5",
];

function conditionLabel(condition: WeatherCondition): string {
  return CONDITION_META[condition]?.label ?? condition;
}

function conditionEmoji(condition: WeatherCondition): string {
  return CONDITION_META[condition]?.emoji ?? "🌡️";
}

export function SavedPredictions() {
  const { data: predictions, isLoading, isError } = useGetPredictions();
  const deleteMutation = useDeletePrediction();

  const handleDelete = async (id: string, city: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success(`Prediction for ${city} deleted`);
    } catch {
      toast.error("Failed to delete prediction");
    }
  };

  return (
    <div>
      <h3 className="font-display font-bold text-lg text-foreground mb-3 flex items-center gap-2">
        <span className="text-xl">📌</span>
        Saved Predictions
        {predictions && predictions.length > 0 && (
          <span className="text-sm font-normal text-muted-foreground ml-1">
            ({predictions.length})
          </span>
        )}
      </h3>

      {isLoading && (
        <div data-ocid="saved.loading_state" className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-xl bg-white/8" />
          ))}
        </div>
      )}

      {isError && (
        <div
          data-ocid="saved.error_state"
          className="glass-card rounded-xl p-4 text-sm text-destructive border border-destructive/20"
        >
          Failed to load saved predictions from the backend.
        </div>
      )}

      {!isLoading && !isError && predictions?.length === 0 && (
        <div
          data-ocid="saved.empty_state"
          className="glass-card rounded-xl p-8 text-center"
        >
          <div className="text-4xl mb-3">📭</div>
          <p className="text-muted-foreground text-sm">
            No saved predictions yet.
          </p>
          <p className="text-muted-foreground/60 text-xs mt-1">
            Search for a city and click "Save Prediction" to add one.
          </p>
        </div>
      )}

      {!isLoading && !isError && predictions && predictions.length > 0 && (
        <div data-ocid="saved.list" className="space-y-2">
          <AnimatePresence>
            {predictions.map((p, idx) => {
              const formattedDate = (() => {
                try {
                  return new Date(p.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  });
                } catch {
                  return p.date;
                }
              })();
              return (
                <motion.div
                  key={p.id}
                  data-ocid={ITEM_OCIDS[idx] ?? `saved.item.${idx + 1}`}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="glass-card rounded-xl px-4 py-3 flex items-center gap-4"
                >
                  {/* Emoji */}
                  <div className="text-2xl shrink-0">
                    {conditionEmoji(p.condition)}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <MapPin className="w-3 h-3 text-primary shrink-0" />
                      <span className="font-semibold text-sm text-foreground truncate">
                        {p.city}
                      </span>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-white/8 text-muted-foreground shrink-0">
                        {p.source === DataSource.nasaPower ? "🛰 NASA" : "🌐 OM"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        <Thermometer className="w-3 h-3" />
                        {Math.round(p.temperature)}°C ·{" "}
                        {conditionLabel(p.condition)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formattedDate}
                      </span>
                    </div>
                  </div>

                  {/* Delete */}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        data-ocid={
                          DELETE_OCIDS[idx] ?? `saved.delete_button.${idx + 1}`
                        }
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="glass-card border-border">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="font-display">
                          Delete Prediction?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently remove the weather prediction
                          for <strong>{p.city}</strong>.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="bg-white/10 border-white/20 hover:bg-white/15">
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(p.id, p.city)}
                          className="bg-destructive/80 hover:bg-destructive text-destructive-foreground"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
