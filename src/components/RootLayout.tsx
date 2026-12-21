import { NavLink, Outlet } from 'react-router';

export function RootLayout() {
  return (
    <>
      <header className="header">
        <strong>Rick &amp; Morty catalog</strong>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Characters
          </NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
