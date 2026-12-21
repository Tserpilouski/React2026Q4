import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { CHARACTERS, fakeApi } from './fixtures';

const fetchMock = vi.fn((input: string) => {
  const { status, body } = fakeApi(new URL(input));
  return Promise.resolve(Response.json(body, { status }));
});

function Probe() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <output data-testid="url">{pathname + search}</output>
      <button type="button" onClick={() => navigate(-1)}>
        history back
      </button>
    </>
  );
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <Probe />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const url = () => screen.getByTestId('url').textContent;
const item = (name: string) => screen.findByRole('link', { name });

beforeEach(() => {
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});

describe('list and pagination', () => {
  it('writes page 1 to the URL and selects nothing on first load', async () => {
    renderAt('/');
    expect(await item('Rick Sanchez')).toBeInTheDocument();
    expect(url()).toBe('/?page=1');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });

  it('shows pagination only after data loads', async () => {
    renderAt('/?page=1');
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
  });

  it('keeps the URL and the visible page in sync', async () => {
    const user = renderAt('/?page=1');
    await user.click(await screen.findByRole('button', { name: 'Next' }));
    expect(await item('Summer Smith')).toBeInTheDocument();
    expect(url()).toBe('/?page=2');

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(await item('Rick Sanchez')).toBeInTheDocument();
    expect(url()).toBe('/?page=1');

    await user.click(screen.getByRole('button', { name: 'history back' }));
    expect(await item('Summer Smith')).toBeInTheDocument();
  });

  it.each(['/?page=abc', '/?page=-2', '/?page=99'])('falls back to page 1 for %s', async (path) => {
    renderAt(path);
    expect(await item('Rick Sanchez')).toBeInTheDocument();
    expect(url()).toBe('/?page=1');
  });

  it('shows an error and retries', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    const user = renderAt('/?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent('500');

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await item('Rick Sanchez')).toBeInTheDocument();
  });

  it('handles a rejection that is not an Error', async () => {
    fetchMock.mockRejectedValueOnce('offline');
    renderAt('/?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent('Unknown error');
  });
});

describe('search', () => {
  it('resets to page 1 and puts the query into the URL', async () => {
    const user = renderAt('/?page=2');
    await item('Summer Smith');
    await user.type(screen.getByRole('searchbox'), ' morty ');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(await item('Morty Smith')).toBeInTheDocument();
    expect(url()).toBe('/?page=1&search=morty');

    await user.clear(screen.getByRole('searchbox'));
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(url()).toBe('/?page=1');
  });

  it('restores the query from the URL and reports no matches', async () => {
    renderAt('/?page=1&search=zzz');
    expect(await screen.findByText('Nothing found.')).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveValue('zzz');
  });
});

describe('details', () => {
  it('opens beside the list and closes, keeping page and search', async () => {
    const user = renderAt('/?page=2&search=smith');
    const link = await item('Beth Smith');

    let respond!: (response: Response) => void;
    fetchMock.mockReturnValueOnce(
      new Promise<Response>((resolve) => {
        respond = resolve;
      }),
    );
    await user.click(link);
    expect(screen.getByText('Loading details…')).toBeInTheDocument();
    respond(Response.json(CHARACTERS[3]));
    expect(await screen.findByRole('heading', { name: 'Beth Smith' })).toBeInTheDocument();
    expect(url()).toBe('/character/4?page=2&search=smith');
    expect(screen.getByRole('region', { name: 'Characters' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Close' }));
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(url()).toBe('/?page=2&search=smith');
  });

  it.each(['/character/999', '/character/abc'])('reports a missing item at %s', async (path) => {
    renderAt(path);
    expect(await screen.findByText('Character not found.')).toBeInTheDocument();
  });
});

describe('other routes', () => {
  it('opens About from the navigation', async () => {
    const user = renderAt('/?page=1');
    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(screen.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('shows 404 with a way back', async () => {
    const user = renderAt('/nope/deeper');
    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Back to the catalog' }));
    expect(await item('Rick Sanchez')).toBeInTheDocument();
  });
});
