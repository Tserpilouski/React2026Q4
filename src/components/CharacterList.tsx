import { NavLink } from 'react-router';
import type { Character } from '../api/characters';

interface Props {
  characters: Character[];
  query: string;
}

export function CharacterList({ characters, query }: Props) {
  return (
    <ul className="cards">
      {characters.map((character) => (
        <li key={character.id}>
          <NavLink
            className="card"
            to={{
              pathname: `/character/${character.id}`,
              search: query,
            }}
          >
            <img src={character.image} alt="" width={96} height={96} loading="lazy" />
            <span>{character.name}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
