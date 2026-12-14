import type { SearchResult } from '../hooks/useWeatherSearch';
import { makeLocationId } from '../state/locationsReducer';
import type { SavedLocation } from '../types';

export function toSavedLocation(result: SearchResult): SavedLocation {
  return {
    id: makeLocationId(result.latitude, result.longitude, result.units),
    name: result.country ? `${result.name}, ${result.country}` : result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    units: result.units,
    weather: result.weather,
    status: 'success',
  };
}
