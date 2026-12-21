import { Navigate, Outlet, useLocation, useNavigate, useOutlet } from 'react-router';
import { fetchCharacters } from '../api/characters';
import { CatalogResults } from '../components/CatalogResults';
import { SearchForm } from '../components/SearchForm';
import { buildCatalogSearch, useCatalogParams } from '../hooks/useCatalogParams';
import { useRequest } from '../hooks/useRequest';

export function CatalogPage() {
  const { page, search, query, isCanonical } = useCatalogParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const hasDetails = useOutlet() !== null;
  const { state, retry } = useRequest(query, (signal) => fetchCharacters({ page, search }, signal));

  const isOutOfRange = state.status === 'success' && page > 1 && state.data.results.length === 0;

  if (!isCanonical || isOutOfRange) {
    const target = isOutOfRange ? buildCatalogSearch(1, search) : query;
    return <Navigate to={{ pathname, search: target }} replace />;
  }

  const openPage = (next: number) =>
    navigate({ pathname, search: buildCatalogSearch(next, search) });
  const applySearch = (value: string) =>
    navigate({ pathname: '/', search: buildCatalogSearch(1, value) });

  return (
    <div className={hasDetails ? 'catalog catalog--split' : 'catalog'}>
      <section aria-label="Characters">
        <h1>Character catalog</h1>
        <SearchForm key={search} initialValue={search} onSearch={applySearch} />
        <CatalogResults
          state={state}
          page={page}
          query={query}
          onRetry={retry}
          onPageChange={openPage}
        />
      </section>
      <Outlet />
    </div>
  );
}
