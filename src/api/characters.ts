export const API_URL = 'https://rickandmortyapi.com/api';

export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  gender: string;
  image: string;
  origin: { name: string };
  location: { name: string };
  episode: string[];
}

export interface CharacterList {
  info: { pages: number };
  results: Character[];
}

interface ListQuery {
  page: number;
  search: string;
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T | null> {
  const response = await fetch(url, { signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
  return (await response.json()) as T;
}

export async function fetchCharacters(
  { page, search }: ListQuery,
  signal: AbortSignal,
): Promise<CharacterList> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set('name', search);

  const data = await getJson<CharacterList>(`${API_URL}/character?${params}`, signal);
  return data ?? { info: { pages: 0 }, results: [] };
}

export function fetchCharacter(id: number, signal: AbortSignal): Promise<Character | null> {
  return getJson<Character>(`${API_URL}/character/${id}`, signal);
}
