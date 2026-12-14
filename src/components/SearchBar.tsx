import { useState, type FormEvent } from 'react';
import type { Units } from '../types';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
  disabled?: boolean;
}

export function SearchBar({ onSearch, disabled = false }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) return;
    onSearch(trimmed, units);
  }

  return (
    <search>
      <form className="search-bar" onSubmit={handleSubmit}>
        <label className="visually-hidden" htmlFor="city">
          City
        </label>
        <input
          id="city"
          type="text"
          placeholder="Search for a city…"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          autoComplete="off"
        />
        <label className="visually-hidden" htmlFor="units">
          Units
        </label>
        <select
          id="units"
          value={units}
          onChange={(event) => setUnits(event.target.value as Units)}
        >
          <option value="metric">°C (metric)</option>
          <option value="imperial">°F (imperial)</option>
        </select>
        <button type="submit" disabled={disabled || city.trim() === ''}>
          Search
        </button>
      </form>
    </search>
  );
}
