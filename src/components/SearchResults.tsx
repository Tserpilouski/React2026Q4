import type { SearchResult } from '../hooks/useWeatherSearch';
import type { Status } from '../types';
import { WeatherCard } from './WeatherCard';

interface SearchResultsProps {
  status: Status;
  result: SearchResult | null;
  error: string | null;
  isSaved: boolean;
  onSave: () => void;
}

export function SearchResults({ status, result, error, isSaved, onSave }: SearchResultsProps) {
  if (status === 'loading') {
    return <output className="muted">Loading weather…</output>;
  }
  if (status === 'error' && error) {
    return (
      <p role="alert" className="error-message">
        {error}
      </p>
    );
  }
  if (status === 'success' && result) {
    return <WeatherCard result={result} isSaved={isSaved} onSave={onSave} />;
  }
  return <p className="muted">Search for a city to see its current weather.</p>;
}
