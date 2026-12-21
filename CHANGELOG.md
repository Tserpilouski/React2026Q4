# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Router choice and mode

- **Did:** Decision only, no code yet. Router setup is the next step.
- **Options considered:** React Router vs TanStack Router; for React Router, declarative mode vs data mode
  (loaders/actions). Criteria: the API needed (nested layout + `Outlet`, params, search params), the
  data-loading model, learning/setup cost, type safety, testability, and how the router fits with later
  state/query choices ("library paths"). Reading: `docs/router.md` → _Getting Started_ / _API Reference_ /
  _URL values_, TanStack Router official docs.
- **Decision & justification:** React Router, declarative mode. In the student's words: "I want to use Redux
  and RTK Query later, and it will fit better with React Router."
- **Concepts explained:** Template repo vs fork (no shared history; syncing via a second remote +
  cherry-pick/checkout); what declarative vs data mode mean in React Router.
- **Declarative vs data mode — student's justification (own words):** Data will be loaded by RTK Query
  (later tasks), not by routes: hooks like `useGetCharactersQuery(page, search)` are called in components,
  with `page`, `search` and `id` read from the URL via `useSearchParams` / `useParams`. Loaders aren't needed
  because (1) RTK Query already provides caching, deduplication, loading/error states and invalidation, so
  loaders would duplicate it; (2) in Task 4 all requests must go through the query library, and loader
  fetches would bypass it; (3) one data source is easier to explain and test: the router owns URL and
  navigation, RTK Query owns server state.
- **TODO:** Plan the route tree and nested layout (pages, what goes in the layout, where `<Outlet />` sits,
  how the 404 catches unknown paths).

## 2026-12-22 — Implementation, tests and refactoring

- **Did:** The AI assistant (Claude) generated the application, unit tests and e2e specs at the student's
  request: routes and nested layout, list with search and URL-synced pagination, detail view, About and 404
  pages, SPA fallback configs. The coaching protocol was not followed for this work.
- **Route tree:** `RootLayout` (header, nav, `Outlet`) → `/` `CatalogPage` with nested `character/:id`
  (`CharacterDetails` in its `Outlet`), `about`, and `*` for the 404.
- **Decisions (made by the assistant, not by the student):**
  - **URL schema** `/character/:id?page=&search=`: the selected item is a route param, list state is in the
    query string. A missing, malformed or out-of-range `page` is replaced with a valid one.
  - **Data loading** for this task: plain `fetch` in a `useRequest` hook. RTK Query is left for later tasks.
  - **Search on submit**, so that history does not get an entry per keystroke. A new search opens page 1.
  - **E2E scope:** pagination with reload and back, opening and closing details, direct nested URL, search,
    404, smoke test. A page object for the catalog; the API is mocked for stable results.
  - **Unit tests:** routing behavior through `MemoryRouter` with a mocked `fetch`.
  - **Component split** (function length lint warning): URL logic stays in `CatalogPage`, rendering of request
    states moved to `CatalogResults`; the character card moved to `CharacterInfo`.
- **Fixes:** The starter smoke test needed a router around `App` and a "Character catalog" heading.
- **TODO:** Set the GitHub username on the About page, check the app against the real API, deploy and add the
  link to the PR, open the PR into `routing`.
