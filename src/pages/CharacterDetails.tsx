import { Link, useParams } from 'react-router';
import { fetchCharacter } from '../api/characters';
import { CharacterInfo } from '../components/CharacterInfo';
import { ErrorMessage } from '../components/ErrorMessage';
import { Loader } from '../components/Loader';
import { useCatalogParams } from '../hooks/useCatalogParams';
import { useRequest } from '../hooks/useRequest';

export function CharacterDetails() {
  const { id = '' } = useParams();
  const { query } = useCatalogParams();
  const { state, retry } = useRequest(id, (signal) =>
    /^\d+$/u.test(id) ? fetchCharacter(Number(id), signal) : Promise.resolve(null),
  );

  return (
    <aside className="details" aria-label="Character details">
      <Link className="details__close" to={{ pathname: '/', search: query }}>
        Close
      </Link>
      {state.status === 'loading' && <Loader label="Loading details…" />}
      {state.status === 'error' && <ErrorMessage message={state.message} onRetry={retry} />}
      {state.status === 'success' &&
        (state.data === null ? (
          <p className="message">Character not found.</p>
        ) : (
          <CharacterInfo character={state.data} />
        ))}
    </aside>
  );
}
