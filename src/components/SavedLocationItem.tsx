import { useRefetchWhenLoading } from '../hooks/useRefetchWhenLoading';
import { describeWeather, formatTemperature, formatTime } from '../lib/format';
import { useLocationsDispatch } from '../state/useLocations';
import type { SavedLocation } from '../types';

function LocationSummary({ location }: { location: SavedLocation }) {
  const { name, units, weather, status, error } = location;

  return (
    <div className="saved-info">
      <strong>{name}</strong>
      {weather && (
        <span>
          {formatTemperature(weather.tempC, units)} · {describeWeather(weather.code)}
          <small> (updated {formatTime(weather.fetchedAt)})</small>
        </span>
      )}
      {status === 'loading' && <output>Loading…</output>}
      {status === 'error' && error && <span role="alert">{error}</span>}
    </div>
  );
}

export function SavedLocationItem({ location }: { location: SavedLocation }) {
  const dispatch = useLocationsDispatch();
  useRefetchWhenLoading(location);
  const { id, name, status } = location;

  return (
    <li className="saved-item">
      <LocationSummary location={location} />
      <div className="saved-actions">
        <button
          type="button"
          onClick={() => dispatch({ type: 'fetchStart', id })}
          disabled={status === 'loading'}
          aria-label={`Refetch ${name}`}
        >
          Refresh
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => dispatch({ type: 'remove', id })}
          aria-label={`Remove ${name}`}
        >
          Remove
        </button>
      </div>
    </li>
  );
}
