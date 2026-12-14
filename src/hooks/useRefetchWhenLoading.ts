import { useEffect } from 'react';
import { fetchCurrentWeather, isAbortError, toErrorMessage } from '../api/weather';
import { useLocationsDispatch } from '../state/useLocations';
import type { SavedLocation } from '../types';

/**
 * The Refresh button only flips `status` to "loading"; this effect does the
 * request, aborts it on cleanup and ignores aborted (stale) responses.
 */
export function useRefetchWhenLoading(location: SavedLocation) {
  const dispatch = useLocationsDispatch();
  const { id, latitude, longitude, units, status } = location;

  useEffect(() => {
    if (status !== 'loading') return;
    const controller = new AbortController();

    fetchCurrentWeather(latitude, longitude, units, controller.signal)
      .then((weather) => dispatch({ type: 'fetchSuccess', id, weather }))
      .catch((err: unknown) => {
        if (isAbortError(err)) return;
        dispatch({
          type: 'fetchError',
          id,
          error: toErrorMessage(err),
        });
      });

    return () => controller.abort();
  }, [status, id, latitude, longitude, units, dispatch]);
}
