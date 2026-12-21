import type { Character } from '../api/characters';

export function CharacterInfo({ character }: { character: Character }) {
  return (
    <>
      <h2>{character.name}</h2>
      <img src={character.image} alt={character.name} width={240} height={240} />
      <dl>
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
        <dt>Gender</dt>
        <dd>{character.gender}</dd>
        <dt>Origin</dt>
        <dd>{character.origin.name}</dd>
        <dt>Location</dt>
        <dd>{character.location.name}</dd>
        <dt>Episodes</dt>
        <dd>{character.episode.length}</dd>
      </dl>
    </>
  );
}
