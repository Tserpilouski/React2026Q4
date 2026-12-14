import { useContext } from 'react';
import { LocationsContext, LocationsDispatchContext } from './context';

export function useLocations() {
  const value = useContext(LocationsContext);
  if (value === null) {
    throw new Error('useLocations must be used inside <LocationsProvider>');
  }
  return value;
}

export function useLocationsDispatch() {
  const value = useContext(LocationsDispatchContext);
  if (value === null) {
    throw new Error('useLocationsDispatch must be used inside <LocationsProvider>');
  }
  return value;
}
