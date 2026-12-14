import type { Place, Units, Weather } from '../types';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export class WeatherApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WeatherApiError';
  }
}

interface GeocodingResponse {
  results?: Array<{
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  }>;
}

interface ForecastResponse {
  current?: { temperature_2m: number; weather_code: number };
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new WeatherApiError(
      'Could not reach the weather service. Check your internet connection and try again.',
    );
  }
  if (!response.ok) {
    throw new WeatherApiError(
      `The weather service is unavailable right now (error ${response.status}). Please try again later.`,
    );
  }
  return (await response.json()) as T;
}

export async function geocodeCity(city: string, signal?: AbortSignal): Promise<Place> {
  const params = new URLSearchParams({
    name: city,
    count: '1',
    language: 'en',
    format: 'json',
  });
  const data = await getJson<GeocodingResponse>(`${GEOCODING_URL}?${params}`, signal);
  const first = data.results?.[0];
  if (!first) {
    throw new WeatherApiError(
      `We couldn't find a city called "${city}". Check the spelling and try again.`,
    );
  }
  return {
    name: first.name,
    country: first.country,
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

/**
 * Requests the temperature in the selected units, then normalises it to °C
 * so it fits the stored `Weather.tempC` shape. Display converts back.
 */
export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
  });
  const data = await getJson<ForecastResponse>(`${FORECAST_URL}?${params}`, signal);
  if (!data.current) {
    throw new WeatherApiError('The weather service returned no data for this location.');
  }
  const raw = data.current.temperature_2m;
  const tempC = units === 'imperial' ? ((raw - 32) * 5) / 9 : raw;
  return {
    tempC,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function toErrorMessage(error: unknown): string {
  if (error instanceof WeatherApiError) return error.message;
  return 'Something went wrong while loading the weather. Please try again.';
}
