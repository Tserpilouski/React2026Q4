import { useCallback, useEffect, useState } from 'react';
import { fetchCurrentWeather, geocodeCity, isAbortError, toErrorMessage } from '../api/weather';
import type { Place, Status, Units, Weather } from '../types';

export interface SearchResult extends Place {
  units: Units;
  weather: Weather;
}

interface SearchRequest {
  city: string;
  units: Units;
  // New object on every submit, so searching the same city again re-runs the effect.
  nonce: number;
}

/** Runs a city search; the fetch lives in an effect that aborts stale requests. */
export function useWeatherSearch() {
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();

    async function run(current: SearchRequest) {
      try {
        const place = await geocodeCity(current.city, controller.signal);
        const weather = await fetchCurrentWeather(
          place.latitude,
          place.longitude,
          current.units,
          controller.signal,
        );
        setResult({ ...place, units: current.units, weather });
        setStatus('success');
      } catch (err) {
        if (isAbortError(err)) return;
        setResult(null);
        setError(toErrorMessage(err));
        setStatus('error');
      }
    }

    void run(request);

    return () => controller.abort();
  }, [request]);

  const search = useCallback((city: string, units: Units) => {
    setStatus('loading');
    setError(null);
    setRequest((prev) => ({ city, units, nonce: (prev?.nonce ?? 0) + 1 }));
  }, []);

  return { search, status, result, error };
}
