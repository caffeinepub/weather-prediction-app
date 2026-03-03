import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface WeatherPrediction {
    id: string;
    latitude: number;
    source: DataSource;
    temperature: number;
    city: string;
    date: string;
    windSpeed: number;
    humidity: bigint;
    longitude: number;
    condition: WeatherCondition;
}
export enum DataSource {
    nasaPower = "nasaPower",
    openMeteo = "openMeteo"
}
export enum WeatherCondition {
    cloudy = "cloudy",
    stormy = "stormy",
    snowy = "snowy",
    sunny = "sunny",
    rainy = "rainy"
}
export interface backendInterface {
    addPrediction(id: string, city: string, latitude: number, longitude: number, temperature: number, condition: WeatherCondition, date: string, humidity: bigint, windSpeed: number, source: DataSource): Promise<void>;
    deletePrediction(id: string): Promise<void>;
    fetchAndStorePrediction(city: string, latitude: number, longitude: number, dataSource: DataSource): Promise<string>;
    getPredictionById(id: string): Promise<WeatherPrediction>;
    getPredictions(): Promise<Array<WeatherPrediction>>;
    updatePrediction(id: string, city: string, latitude: number, longitude: number, temperature: number, condition: WeatherCondition, date: string, humidity: bigint, windSpeed: number, source: DataSource): Promise<void>;
}
