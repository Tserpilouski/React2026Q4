import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <article className="message">
      <h1>404</h1>
      <p>This page does not exist.</p>
      <Link to="/">Back to the catalog</Link>
    </article>
  );
}
