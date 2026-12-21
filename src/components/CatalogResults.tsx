import type { CharacterList as CharacterListData } from '../api/characters';
import type { RequestState } from '../hooks/useRequest';
import { CharacterList } from './CharacterList';
import { ErrorMessage } from './ErrorMessage';
import { Loader } from './Loader';
import { Pagination } from './Pagination';

interface Props {
  state: RequestState<CharacterListData>;
  page: number;
  query: string;
  onRetry: () => void;
  onPageChange: (page: number) => void;
}

export function CatalogResults({ state, page, query, onRetry, onPageChange }: Props) {
  if (state.status === 'loading') return <Loader label="Loading characters…" />;
  if (state.status === 'error') return <ErrorMessage message={state.message} onRetry={onRetry} />;

  const { results, info } = state.data;
  if (results.length === 0) return <p className="message">Nothing found.</p>;

  return (
    <>
      <CharacterList characters={results} query={query} />
      <Pagination page={page} pages={info.pages} onChange={onPageChange} />
    </>
  );
}
