import type { SubmitEvent } from 'react';

interface Props {
  initialValue: string;
  onSearch: (value: string) => void;
}

export function SearchForm({ initialValue, onSearch }: Props) {
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('search');
    onSearch(typeof value === 'string' ? value.trim() : '');
  };

  return (
    <search>
      <form className="search" onSubmit={handleSubmit}>
        <input
          type="search"
          name="search"
          aria-label="Search by name"
          placeholder="Search by name"
          defaultValue={initialValue}
        />
        <button type="submit">Search</button>
      </form>
    </search>
  );
}
