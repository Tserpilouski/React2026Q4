import { CrashButton } from './components/CrashButton';
import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { SearchResults } from './components/SearchResults';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { toSavedLocation } from './lib/savedLocation';
import { useLocations, useLocationsDispatch } from './state/useLocations';

export default function App() {
  const { search, status, result, error } = useWeatherSearch();
  const locations = useLocations();
  const dispatch = useLocationsDispatch();

  const candidate = result ? toSavedLocation(result) : null;
  const isSaved = candidate !== null && locations.some((item) => item.id === candidate.id);

  function handleSave() {
    if (candidate) dispatch({ type: 'add', location: candidate });
  }

  return (
    <main className="app">
      <header>
        <h1>Weather dashboard</h1>
        <CrashButton />
      </header>

      <section className="card" aria-label="Search">
        <SearchBar onSearch={search} disabled={status === 'loading'} />
      </section>

      <section aria-label="Results" aria-live="polite">
        <SearchResults
          status={status}
          result={result}
          error={error}
          isSaved={isSaved}
          onSave={handleSave}
        />
      </section>

      <SavedLocations />
    </main>
  );
}
