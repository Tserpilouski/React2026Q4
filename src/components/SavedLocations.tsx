import { useLocations } from '../state/useLocations';
import { SavedLocationItem } from './SavedLocationItem';

export function SavedLocations() {
  const locations = useLocations();

  return (
    <section className="card" aria-labelledby="saved-heading">
      <h2 id="saved-heading">Saved locations</h2>
      {locations.length === 0 ? (
        <p className="muted">No saved locations yet. Search for a city and save it.</p>
      ) : (
        <ul className="saved-list">
          {locations.map((location) => (
            <SavedLocationItem key={location.id} location={location} />
          ))}
        </ul>
      )}
    </section>
  );
}
