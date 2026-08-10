import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <p>404</p>
      <h1>Page not found</h1>
      <span>The page you requested does not exist.</span>

      <Link to="/dashboard">Return to Dashboard</Link>
    </main>
  );
}
