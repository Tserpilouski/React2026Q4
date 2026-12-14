import type { SavedLocation, Weather } from '../types';

export type LocationsAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'fetchStart'; id: string }
  | { type: 'fetchSuccess'; id: string; weather: Weather }
  | { type: 'fetchError'; id: string; error: string };

function update(
  state: SavedLocation[],
  id: string,
  patch: Partial<SavedLocation>,
): SavedLocation[] {
  return state.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

/** Pure reducer: no side effects, easy to unit test. */
export function locationsReducer(state: SavedLocation[], action: LocationsAction): SavedLocation[] {
  switch (action.type) {
    case 'add':
      if (state.some((item) => item.id === action.location.id)) return state;
      return [...state, action.location];
    case 'remove':
      return state.filter((item) => item.id !== action.id);
    case 'fetchStart':
      return update(state, action.id, {
        status: 'loading',
        error: undefined,
      });
    case 'fetchSuccess':
      return update(state, action.id, {
        status: 'success',
        weather: action.weather,
        error: undefined,
      });
    case 'fetchError':
      return update(state, action.id, {
        status: 'error',
        error: action.error,
      });
  }
}

export function makeLocationId(latitude: number, longitude: number, units: string): string {
  return `${latitude.toFixed(3)},${longitude.toFixed(3)}:${units}`;
}

/** Items that were mid-fetch when the page closed can't still be loading. */
export function resetInterruptedFetches(items: SavedLocation[]): SavedLocation[] {
  return items.map((item) => (item.status === 'loading' ? { ...item, status: 'idle' } : item));
}
