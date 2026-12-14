# Decision log — Weather Dashboard (Task 1)

Append-only. One entry per decision point or working session: what was done, which options were on the table, what was chosen and why, which concepts were explained, and what is still open.

## 2026-12-14 — Routing and folder structure

- **Did:** Discussed adding a router and a `views/` folder for pages. Nothing installed yet: the student will install `react-router` (v8; `react-router-dom` no longer exists) and fix the imports in `src/routes/routes.ts`.
- **Options considered:** No router (one page, as the spec describes) vs adding React Router. Folder layouts: by file type (`views/`, `components/`, `hooks/`, …), by feature (`features/…`), or flat. Criteria: how many screens there really are, where shared logic and types live, where tests sit, and whether a reviewer can understand `src/` at a glance.
- **Decision & justification:** Use a router plus a `views/` folder for pages: "the app has several screens: city search with result cards, a saved-cities page, and a main page with the selected city."
- **Concepts explained:** React Router v8 package layout (`react-router` and `react-router/dom`). A `.ts` file can't contain JSX, it needs `.tsx`. The spec does not require routing, so the router is an extra decision the student has to defend.
- **TODO:** Decide where saved-locations state lives so all routes can reach it. Decide how the router's `errorElement` and the Error Boundary from Feature 7 split the work.

## 2026-12-14 — Where the saved-locations state lives

- **Did:** Planning only, no code. Settled where the saved-locations collection lives across routes.
- **Options considered:** State inside a page component vs state lifted to a common parent above the routes, passed down by props or by `useContext`. Criteria: what happens to state when a route unmounts, which pages need read vs write access, prop drilling. Reading: `docs/hooks.md` (lifting state up, `useContext`).
- **Decision & justification:** A provider above the routes holds the collection and exposes it through context, split into a state context and a dispatch context. The student's reasoning: "state inside the Saved page is lost on unmount and the search page can't reach it, so it has to live in a common parent; separate contexts so components that only dispatch don't re-render; `useLocalStorage` sits under the provider for persistence, and the update logic stays pure and testable apart from routing."
- **Concepts explained:** Unmounting resets local state. Lifting state up. Context as a way around prop drilling. Why `dispatch` from `useReducer` has a stable identity, and why a `{ state, dispatch }` object in one context re-renders every consumer (a new object on each render fails the `Object.is` comparison).
- **Implemented as:** `src/state/context.ts` (two contexts), `src/state/LocationsProvider.tsx`, `src/state/useLocations.ts` (two hooks that throw a clear error outside the provider).
- **TODO:** Justify `useReducer` vs `useState` for the collection. Decide how `useLocalStorage` is combined with a reducer. Decide what happens to items saved with `status: 'loading'` after a reload.

## 2026-12-14 — `useReducer` vs `useState` for the saved collection

- **Did:** Compared both tools for the collection plus per-item fetch lifecycle (Decision point 1 of the task). Wrote the reducer as a pure function in `src/state/locationsReducer.ts`.
- **Options considered:**
  - `useState<SavedLocation[]>` with helper functions (`addLocation`, `markLoading`, …). Pros: least code, fine for add/remove only. Cons: every lifecycle change is a `setState(prev => prev.map(...))` scattered across components; the transitions can't be tested without rendering.
  - `useReducer` with typed actions. Pros: every transition (`add`, `remove`, `fetchStart`, `fetchSuccess`, `fetchError`) lives in one pure function; the action list documents the lifecycle; `dispatch` is stable (see the context decision). Cons: more boilerplate for a small app.
  - External store (Zustand, Redux Toolkit). Rejected: not needed at this size, and the task is about React fundamentals.
- **Decision & justification:** `useReducer`. "The items have a lifecycle `idle → loading → success/error` and several actions change the same list. I want all transitions in one pure function I can unit test without a DOM, and a stable `dispatch` I can put in its own context."
- **Details worth defending:**
  - `add` ignores an item whose `id` already exists (returns the same array reference, so React skips a re-render).
  - `fetchStart` clears `error`, `fetchSuccess` stores `weather` and clears `error`, `fetchError` keeps the previous `weather` so the user still sees the last known value next to the error.
  - The reducer never mutates its input; a test freezes the array to prove it.
  - The `switch` has no `default` branch on purpose: with a discriminated union TypeScript reports a missing case at compile time.
- **Concepts explained:** Discriminated unions for actions. Reducer purity (no `Date.now()`, no fetch, no `localStorage` inside). Why returning the same reference means "nothing changed".
- **TODO:** none for this decision.

## 2026-12-14 — Persistence: `useLocalStorage` plus a reducer

- **Did:** Built the `useLocalStorage` hook and decided how it cooperates with `useReducer` (Feature 5).
- **Options considered:**
  1. Provider reads storage inline in the reducer or in a `useEffect`. Rejected: Feature 5 asks for a reusable hook, and inline code can't be tested on its own.
  2. Drop `useReducer` and make `dispatch` call `setStored(prev => reducer(prev, action))`. Pros: one state, no duplication. Cons: the task recommends `useReducer`, and the reducer would no longer be "real" reducer state.
  3. `useLocalStorage` for hydration and persistence, `useReducer` for updates; an effect copies the reducer state back into the hook. Pros: both pieces stay generic and independently testable. Cons: the list exists in two states (the hook's copy is only used for writing).
  4. Listen to the `storage` event to sync tabs. Out of scope.
- **Decision & justification:** Option 3. "The hook should know nothing about locations, only about a key and a JSON value. The provider seeds `useReducer` from the hook (its third argument, an init function) and writes every new reducer state back."
- **Details worth defending:**
  - The hook reads once, lazily (`useState(() => readValue(...))`), not on every render.
  - Reading and writing are wrapped in `try/catch`: corrupted JSON or a blocked/full storage falls back to the initial value and the app keeps working in memory.
  - The write is an effect on `[key, value]`, not a side effect inside a state updater, because updaters must be pure and run twice in Strict Mode.
  - Items persisted as `loading` are reset to `idle` by `resetInterruptedFetches` when the provider initialises: the request that was running died with the old page, so keeping `loading` would show a spinner forever.
- **Concepts explained:** Lazy `useState` initialisers. Why side effects don't belong in updater functions. `JSON.parse` returns `unknown` data, so `as T` is a trust assumption at a boundary (acceptable here, would need validation, e.g. with a schema, for untrusted data).
- **TODO:** Consider validating stored data against a schema so a hand-edited `localStorage` entry can't crash rendering.

## 2026-12-14 — When logic becomes a custom hook (Decision point 2)

- **Did:** Went through each piece of stateful logic and decided hook vs inline.
- **Options considered and outcomes:**
  - `useLocalStorage` → **hook**. Generic, reusable, has its own edge cases, required by the task.
  - Search flow (request, status, result, error) → **hook** `useWeatherSearch`. It's four pieces of state and an effect that belong together and have nothing to do with markup; `App` stays a layout.
  - Per-item refetch effect → **inline** in `SavedLocationItem`. It's tied to one component's props and has one call site; extracting it would hide a short effect behind a name without making it reusable.
  - Form fields (`city`, `units`) → **inline** `useState` in `SearchBar`. Two values used only there.
  - Locations access → **two tiny hooks** (`useLocations`, `useLocationsDispatch`) so that components don't touch the context objects and misuse outside the provider fails with a readable message.
- **Decision & justification:** "A hook is worth it when the logic is reusable or when it's a cohesive unit of state plus effects that I want to test separately from markup. If it has one caller and is a dozen lines, it stays inline."
- **Concepts explained:** Custom hooks share logic, not state (each call gets its own state). Hooks must start with `use` so the Rules of Hooks lint can check them.
- **TODO:** none.

## 2026-12-14 — Data fetching with `useEffect`, cancellation and refetch (Feature 6)

- **Did:** Implemented the search fetch in `useWeatherSearch` and the per-item refetch in `SavedLocationItem`, both through `useEffect`.
- **Options considered:**
  - Fetch directly in the submit/click handler. Simpler, but the task requires effects, and cancellation on unmount is harder.
  - Effect keyed on a "request" object (search) and effect keyed on the item's `status` (refetch).
  - Ignore stale responses with a boolean flag vs `AbortController`. The flag stops state updates but still lets the request finish; `AbortController` actually cancels the network request.
  - A data-fetching library (TanStack Query). Rejected: the task is about understanding `useEffect`.
- **Decision & justification:**
  - Search: submitting stores `{ city, units, nonce }`; the effect depends on that object and runs the two requests (geocoding, then weather). The `nonce` makes searching the same city twice run the effect again.
  - Refetch: the Refresh button only dispatches `fetchStart`; an effect in the item runs when `status === "loading"`. "State describes what is happening, the effect makes it happen. It also means an item that is still `loading` when its component remounts will refetch on its own."
  - Both use `AbortController`, abort in the cleanup function, and ignore `AbortError` so an aborted request never dispatches an error.
- **Details worth defending:**
  - In Strict Mode development the effect runs, cleans up and runs again; the first request is aborted, so there is one real result and no duplicate state update.
  - The Search button is disabled while loading, so two searches can't race; if one did, the cleanup would still abort the older one.
  - `setStatus("loading")` and `setError(null)` are called in the `search` callback, not synchronously inside the effect. Oxlint's `set-state-in-effect` rule flagged the first version: an effect should synchronise with the outside world, while the state change caused by a user action belongs in the event handler.
  - The `useEffect` dependency array is complete (`react/exhaustive-deps` is set to `error`).
- **Concepts explained:** Effect cleanup, `AbortController` and `AbortError`. Why dependencies must list everything the effect reads. The difference between an event handler (what the user did) and an effect (keeping something in sync).
- **TODO:** none.

## 2026-12-14 — Units: fetch in the selected units, store in the fixed shape (Feature 2/3)

- **Did:** Added a units selector next to the Search button; the chosen units are sent to the API and stored on the saved location. First version always fetched °C and converted on display; changed after re-reading the spec ("fetch current weather in the selected units").
- **Options considered:**
  1. Always request °C and convert for display. Simple and one source of truth, but the request doesn't use the selected units.
  2. Request in the selected units and store the raw number. Breaks the fixed shape: `weather.tempC` would hold Fahrenheit.
  3. Request in the selected units, convert to °C at the API boundary, store `tempC`, convert back for display from the item's own `units`.
- **Decision & justification:** Option 3. "The spec fixes the stored shape as `tempC` and also says to fetch in the selected units. The API layer is the only place that knows about the API's unit parameter, so it converts the answer back to Celsius and the rest of the app sees one unit."
- **Details worth defending:** `units` belongs to the saved location, not to a global setting, so two saved entries for the same city in different units are different items (the id includes the units). Display rounds with `Math.round` after converting. A test asserts that `temperature_unit=fahrenheit` is in the URL and that 50 °F is stored as 10 °C.
- **Concepts explained:** Normalising data at an API boundary. Why a conversion round trip is fine here (display rounds to whole degrees).
- **TODO:** none.

## 2026-12-14 — Item identity and duplicates

- **Did:** Defined how a saved location gets its `id`.
- **Options considered:** `crypto.randomUUID()` (unique per click, so the same city could be saved many times); city name (collides for "Paris, France" vs "Paris, Texas", and names can change); coordinates plus units.
- **Decision & justification:** `latitude.toFixed(3),longitude.toFixed(3):units`. "The same place in the same units is the same item, so saving twice is impossible, the Save button turns into a disabled "Saved", and the reducer also ignores a duplicate `add` as a second line of defence. The id is stable across reloads, which matters for `key` props and for persistence."
- **Concepts explained:** Stable keys in lists. Rounding coordinates to three decimals (about 100 m) so float noise doesn't create "different" places.
- **TODO:** none.

## 2026-12-14 — Loading and human-readable errors (Feature 3)

- **Did:** Built the API layer in `src/api/weather.ts` with a dedicated `WeatherApiError` and a single `toErrorMessage` helper.
- **Options considered:** Show `error.message` straight from `fetch` ("Failed to fetch" is not for humans); a generic "Error" everywhere; typed error classes with user-facing messages; storing error codes and translating in the UI.
- **Decision & justification:** The API layer throws `WeatherApiError` with a message written for the user, for each case: network failure, HTTP error (includes the status), unknown city (includes the typed city) and empty response. Anything else becomes a generic sentence. "The UI shows one string and doesn't need to know how it failed. The console stays clean because errors are handled, not logged."
- **Details worth defending:** `AbortError` is re-thrown untouched and is never shown to the user, because it's the cleanup, not a failure. Loading is `role="status"` and errors are `role="alert"`, so screen readers announce them, and tests query by those roles.
- **Concepts explained:** `response.ok` (`fetch` doesn't reject on 404/500). Why the network error and the HTTP error are different failures. ARIA live regions.
- **TODO:** none.

## 2026-12-14 — Error Boundary and the test trigger (Feature 7)

- **Did:** Wrote `ErrorBoundary` (the only class component), `CrashButton` as the test trigger, and wrapped the app in `main.tsx`.
- **Options considered:**
  - Where to place it: around the whole app, around each route, or around each feature.
  - Router `errorElement` vs Error Boundary: the router handles errors from loaders, actions and route rendering; the task explicitly asks for a class-based boundary, so the boundary is the main mechanism and `errorElement` is optional.
  - `react-error-boundary` library vs hand-written. Hand-written, because the task is to understand how it works and the class is one of the allowed exceptions.
  - How to trigger the error: throw in an event handler (not caught by boundaries) vs throw during render after a state change (caught).
- **Decision & justification:** One boundary around the provider and the app, with a fallback that has a "Try again" button. `CrashButton` sets a state flag and throws during render, which is the case boundaries do catch. "The boundary is outside the provider, so after a crash the saved list is rebuilt from `localStorage` instead of keeping possibly broken state."
- **Details worth defending:** `componentDidCatch` logs the error and the component stack with `console.error`, as the task requires. The reset only clears the boundary's own `error` state, so a click on "Try again" shows the app again.
- **Concepts explained:** `getDerivedStateFromError` (choose the fallback) vs `componentDidCatch` (side effects such as logging). What boundaries do not catch: event handlers, async code, SSR, errors in the boundary itself.
- **TODO:** Decide how the fallback and the router's `errorElement` split the work once the routes exist.

## 2026-12-14 — Component decomposition

- **Did:** Split the UI into small components and kept `App` as layout.
- **Result:** `SearchBar` (controlled input and select, owns the form state), `WeatherCard` (presentational: result, `isSaved`, `onSave`), `SavedLocations` (list or empty state), `SavedLocationItem` (one row with its own effect and actions), `ErrorBoundary`, `CrashButton`.
- **Options considered:** One big `App`; a container/presentational split for everything; splitting by feature folders.
- **Decision & justification:** "A component gets its own file when it has its own state or effect or when it can be tested alone. `WeatherCard` gets plain props so I can render it without the provider; `SavedLocationItem` owns the refetch effect because the effect depends only on the item's props."
- **Concepts explained:** Controlled components (the input's value comes from `useState`). Props down, events up.
- **TODO:** Fold this into the final folder layout when the router and `views/` land.

## 2026-12-14 — Tooling and TypeScript strictness (Feature 1)

- **Did:** Vite `react-ts`, Oxlint, Oxfmt, Husky, Vitest with RTL and jsdom, all scripts in `package.json` (`lint`, `format`, `format:check`, `test`, `build`, `prepare`).
- **Decisions:**
  - `strict: true` in `tsconfig.app.json`; `no-explicit-any` and `ban-ts-comment` set to `error` in `.oxlintrc.json` so penalties can't slip in. `react/exhaustive-deps` is `error`.
  - Pre-commit runs `pnpm lint && pnpm format:check`: check, don't rewrite files during commit.
  - Vitest globals enabled and the test setup cleans up the DOM and `localStorage` after each test.
- **Concepts explained:** Why `as T` and `as Units` casts at boundaries are not `any`, but still need care. Why `husky` is installed through the `prepare` script (it runs after `install` and sets the hooks path).
- **TODO:** Verify the pre-commit hook actually fires in the real repository after `pnpm install`.

## 2026-12-15 — Test strategy (Decision point 3)

- **Did:** Wrote 33 tests in six files and ran the full pipeline (lint, type-check, format check, tests, build).
- **Options considered:** Test everything through the UI vs test internals (state values, hook return values of components, CSS classes) vs a mix. Mocking: `vi.mock` of the API module, `vi.stubGlobal("fetch")`, or MSW (optional in the task).
- **Decision & justification:**
  - **User-visible behaviour** (App tests, `SearchBar`, `ErrorBoundary`): what a person sees and does. Queries by role and label, not by class names. Examples: choosing imperial and searching shows °F; a failed search shows an alert and no card; saving puts the city in the list and persists it; a reloaded page restores the list; Refresh on one item updates only that item; Remove removes it.
  - **Logic units tested directly:** `locationsReducer` (every transition, no mutation, duplicates) and `useLocalStorage` (initial value, existing value, writes, functional updates, corrupted JSON) because they are pure logic with edge cases that are awkward to reach through the UI.
  - **API layer** is tested with a stubbed `fetch`: parsing, unknown city, HTTP error, network failure, and that the units parameter is sent.
  - **Implementation details I deliberately do not assert:** the exact shape of internal state, which context is used, how many times a component renders, and the names of internal functions.
  - Mocking choice: `vi.mock` for the App tests (the API module is the seam) and `stubGlobal` for the API tests. MSW would be more realistic, but needs more setup than this app justifies.
- **Concepts explained:** Test behaviour, not implementation. `findBy*` (waits) vs `getBy*` (immediate). Why a deferred promise is needed to observe a loading state. Why a lint-clean test can still be wrong: two early tests failed because of the test itself (an instantly resolved mock never showed "Loading", and Enter on a `<select>` doesn't submit a form).
- **TODO:** Add a test for the stored-`loading` reset through the provider. Consider MSW if the number of endpoints grows.

## 2026-12-15 — Deployment and the pull request

- **Did:** Set `base: "./"` in `vite.config.ts` so the build works from a sub-path (GitHub Pages).
- **Options considered:** GitHub Pages (needs the repository base path, works with `base: "./"` when there is no client-side routing by path), Netlify, Vercel.
- **Decision & justification:** Not decided yet.
- **TODO:** Pick a host, deploy, add the live link to the PR description. With a router, a deep link needs either hash routing or a rewrite rule to `index.html`. Create the branch `functional-components_{github-account}` from `functional-components` and open the PR into `functional-components`, never into `main`.
