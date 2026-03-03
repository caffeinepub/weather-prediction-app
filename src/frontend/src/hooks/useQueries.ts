import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  DataSource,
  WeatherCondition,
  WeatherPrediction,
} from "../backend";
import { useActor } from "./useActor";

const PREDICTIONS_KEY = ["predictions"];

export function useGetPredictions() {
  const { actor, isFetching } = useActor();

  return useQuery<WeatherPrediction[]>({
    queryKey: PREDICTIONS_KEY,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPredictions();
    },
    enabled: !!actor && !isFetching,
  });
}

export interface AddPredictionInput {
  id: string;
  city: string;
  latitude: number;
  longitude: number;
  temperature: number;
  condition: WeatherCondition;
  date: string;
  humidity: bigint;
  windSpeed: number;
  source: DataSource;
}

export function useAddPrediction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: AddPredictionInput) => {
      if (!actor) throw new Error("Actor not initialized");
      await actor.addPrediction(
        input.id,
        input.city,
        input.latitude,
        input.longitude,
        input.temperature,
        input.condition,
        input.date,
        input.humidity,
        input.windSpeed,
        input.source,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PREDICTIONS_KEY });
    },
  });
}

export function useDeletePrediction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not initialized");
      await actor.deletePrediction(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PREDICTIONS_KEY });
    },
  });
}

export function useUpdatePrediction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: AddPredictionInput) => {
      if (!actor) throw new Error("Actor not initialized");
      await actor.updatePrediction(
        input.id,
        input.city,
        input.latitude,
        input.longitude,
        input.temperature,
        input.condition,
        input.date,
        input.humidity,
        input.windSpeed,
        input.source,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PREDICTIONS_KEY });
    },
  });
}
