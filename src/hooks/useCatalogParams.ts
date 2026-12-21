import { useSearchParams } from 'react-router';

export function buildCatalogSearch(page: number, search: string): string {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set('search', search);
  return `?${params}`;
}

export function useCatalogParams() {
  const [params] = useSearchParams();
  const rawPage = params.get('page');
  const parsed = Number(rawPage);
  const page = Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1;
  const search = params.get('search') ?? '';

  return {
    page,
    search,
    isCanonical: rawPage === String(page),
    query: buildCatalogSearch(page, search),
  };
}
