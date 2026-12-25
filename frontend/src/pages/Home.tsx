
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <main>
      <nav>
        <h2>LinkScale</h2>
        <div>
          <Link to="/login">Login</Link>{" "}
          <Link to="/register">Get Started</Link>
        </div>
      </nav>

      <section>
        <h1>Short Links. Powerful Analytics.</h1>
        <p>
          Create, manage, and track your URLs with LinkScale.
          Fast redirects, reliable infrastructure, and meaningful insights.
        </p>
        <Link to="/register">Get Started</Link>
      </section>
    </main>
  );
}
