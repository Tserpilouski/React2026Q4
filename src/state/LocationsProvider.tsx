import { useEffect, useReducer, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { SavedLocation } from '../types';
import { LocationsContext, LocationsDispatchContext } from './context';
import { locationsReducer, resetInterruptedFetches } from './locationsReducer';

export const STORAGE_KEY = 'weather-dashboard:locations';

export function LocationsProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useLocalStorage<SavedLocation[]>(STORAGE_KEY, []);
  const [locations, dispatch] = useReducer(locationsReducer, stored, resetInterruptedFetches);

  useEffect(() => {
    setStored(locations);
  }, [locations, setStored]);

  return (
    <LocationsContext.Provider value={locations}>
      <LocationsDispatchContext.Provider value={dispatch}>
        {children}
      </LocationsDispatchContext.Provider>
    </LocationsContext.Provider>
  );
}
