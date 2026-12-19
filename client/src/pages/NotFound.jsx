import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <section className="hero">
      <h1>404</h1>
      <p className="muted">That page doesn't exist. <Link to="/">Go home</Link></p>
    </section>
  );
}
