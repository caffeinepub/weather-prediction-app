# Weather Prediction App

## Current State
No existing code (full rebuild). Previous version used simulated data with basic weather prediction logic.

## Requested Changes (Diff)

### Add
- HTTP outcalls to fetch real weather data from Open-Meteo API (free, no API key required) for current conditions and forecasts
- HTTP outcalls to NASA POWER API (free, no API key required) for solar radiation, wind, and atmospheric data used in prediction analysis
- Weather prediction engine in the backend combining Open-Meteo forecast data with NASA POWER historical/analysis data
- City search by name with geocoding via Open-Meteo geocoding API
- Display of current weather conditions (temperature, humidity, wind speed, cloud cover, precipitation)
- 7-day forecast display using Open-Meteo forecast data
- NASA-enhanced prediction insights (solar radiation index, atmospheric stability indicators)
- Prediction confidence scores based on combined data sources
- Save/view recent searches (up to 10 cities)

### Modify
- N/A (full rebuild)

### Remove
- N/A (full rebuild)

## Implementation Plan
1. Select `http-outcalls` Caffeine component for backend HTTP requests
2. Generate Motoko backend with:
   - Geocoding lookup via Open-Meteo geocoding API
   - Current weather + 7-day forecast fetch via Open-Meteo forecast API
   - NASA POWER API fetch for solar radiation and atmospheric data for the given location
   - Weather prediction analysis combining both data sources
   - Recent searches storage (stable variable, max 10 entries)
3. Build React frontend with:
   - City search input with geocoding
   - Current weather card (temperature, humidity, wind, precipitation, UV index)
   - NASA-enhanced prediction panel (solar radiation, atmospheric stability, confidence score)
   - 7-day forecast cards
   - Recent searches list
   - Loading and error states
