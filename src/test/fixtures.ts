import type { Character } from '../api/characters';

export function makeCharacter(id: number, name: string): Character {
  return {
    id,
    name,
    status: 'Alive',
    species: 'Human',
    gender: 'Male',
    image: `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`,
    origin: { name: 'Earth' },
    location: { name: 'Citadel' },
    episode: ['1', '2'],
  };
}

export const CHARACTERS = [
  makeCharacter(1, 'Rick Sanchez'),
  makeCharacter(2, 'Morty Smith'),
  makeCharacter(3, 'Summer Smith'),
  makeCharacter(4, 'Beth Smith'),
];

const PAGE_SIZE = 2;

/** A tiny in-memory copy of the API, shared by unit and e2e tests. */
export function fakeApi(url: URL): { status: number; body: unknown } {
  const notFound = { status: 404, body: { error: 'There is nothing here' } };
  const id = /\/character\/(\d+)$/u.exec(url.pathname)?.[1];

  if (id) {
    const character = CHARACTERS.find((item) => item.id === Number(id));
    return character ? { status: 200, body: character } : notFound;
  }

  const name = url.searchParams.get('name')?.toLowerCase() ?? '';
  const page = Number(url.searchParams.get('page') ?? 1);
  const matches = CHARACTERS.filter((item) => item.name.toLowerCase().includes(name));
  const results = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return results.length > 0
    ? { status: 200, body: { info: { pages: Math.ceil(matches.length / PAGE_SIZE) }, results } }
    : notFound;
}
