import { describeWeather, formatTemperature } from '../lib/format';
import type { SearchResult } from '../hooks/useWeatherSearch';

interface WeatherCardProps {
  result: SearchResult;
  isSaved: boolean;
  onSave: () => void;
}

export function WeatherCard({ result, isSaved, onSave }: WeatherCardProps) {
  const title = result.country ? `${result.name}, ${result.country}` : result.name;

  return (
    <article className="card weather-card" aria-label={`Weather in ${title}`}>
      <h2>{title}</h2>
      <p className="temperature">{formatTemperature(result.weather.tempC, result.units)}</p>
      <p className="conditions">{describeWeather(result.weather.code)}</p>
      <button type="button" onClick={onSave} disabled={isSaved}>
        {isSaved ? 'Saved' : 'Save location'}
      </button>
    </article>
  );
}
