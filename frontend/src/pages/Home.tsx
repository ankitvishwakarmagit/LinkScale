
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Link2,
  MousePointerClick,
  ShieldCheck,
  Zap,
  Database,
  Globe2,
  Mail,
  Phone,
} from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "../assets/image.png";

function Home() {
  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="landing-navbar">
        <Link to="/" className="landing-brand">
          <span className="landing-brand-icon">
            <Link2 size={22} />
          </span>
          <span>LinkScale</span>
        </Link>

        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <div className="landing-nav-actions">
          <Link to="/login" className="landing-login-link">
            Login
          </Link>

          <Link to="/register" className="landing-get-started">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-hero-content">
          <div className="landing-eyebrow">
            <Zap size={15} />
            Simple. Fast. Powerful.
          </div>

          <h1>
            Shorten links.
            <br />
            <span>Scale your reach.</span>
          </h1>

          <p>
            Create short, memorable links and understand your audience with
            powerful analytics. Everything you need to manage your links in one
            place.
          </p>

          <div className="landing-hero-actions">
            <Link to="/register" className="landing-primary-button">
              Start for free <ArrowRight size={18} />
            </Link>

            <a href="#features" className="landing-secondary-button">
              Explore features
            </a>
          </div>

          <div className="landing-trust-points">
            <span>
              <CheckCircle2 size={16} /> Easy to use
            </span>
            <span>
              <CheckCircle2 size={16} /> Real-time analytics
            </span>
            <span>
              <CheckCircle2 size={16} /> Secure links
            </span>
          </div>
        </div>

        {/* Hero Image */}
        <div className="landing-hero-visual">
          <img
            src={heroImage}
            alt="LinkScale dashboard showing URL shortening and real-time analytics"
            className="landing-hero-image"
          />
        </div>
      </section>

      {/* Features */}
      <section className="landing-section" id="features">
        <div className="landing-section-heading">
          <span className="landing-section-eyebrow">FEATURES</span>
          <h2>Everything you need to manage links</h2>
          <p>
            Powerful tools designed to make link management simple, efficient,
            and insightful.
          </p>
        </div>

        <div className="landing-feature-grid">
          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <Zap size={23} />
            </div>
            <h3>Lightning-fast redirects</h3>
            <p>
              Redirect users quickly with an optimized backend and Redis caching
              infrastructure.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <BarChart3 size={23} />
            </div>
            <h3>Powerful analytics</h3>
            <p>
              Track link clicks and monitor performance through a clean,
              easy-to-understand dashboard.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <ShieldCheck size={23} />
            </div>
            <h3>Secure by design</h3>
            <p>
              Protect your account and links with authentication, validation,
              and access control.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <Database size={23} />
            </div>
            <h3>Reliable infrastructure</h3>
            <p>
              Built using PostgreSQL, Redis, and background workers for
              dependable link management.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <Globe2 size={23} />
            </div>
            <h3>Manage links anywhere</h3>
            <p>
              Access your links and analytics through a responsive dashboard
              from your devices.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <MousePointerClick size={23} />
            </div>
            <h3>Simple link management</h3>
            <p>
              Create, view, analyze, and deactivate your shortened URLs from
              one place.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="landing-how-section" id="how-it-works">
        <div className="landing-section-heading">
          <span className="landing-section-eyebrow">HOW IT WORKS</span>
          <h2>Get started in three simple steps</h2>
          <p>
            Turn long URLs into shareable links and start tracking their
            performance.
          </p>
        </div>

        <div className="landing-steps-grid">
          <div className="landing-step-card">
            <div className="landing-step-number">01</div>
            <h3>Create your account</h3>
            <p>
              Sign up for LinkScale and access your personal link management
              dashboard.
            </p>
          </div>

          <div className="landing-step-card">
            <div className="landing-step-number">02</div>
            <h3>Shorten your URL</h3>
            <p>
              Paste your long URL and generate a short link that is ready to
              share.
            </p>
          </div>

          <div className="landing-step-card">
            <div className="landing-step-number">03</div>
            <h3>Track performance</h3>
            <p>
              Monitor clicks, view analytics, and manage your links whenever
              you need.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="landing-cta-section">
        <div>
          <h2>Ready to simplify your links?</h2>
          <p>
            Start creating smarter, shorter, and more manageable links today.
          </p>
        </div>

        <Link to="/register" className="landing-primary-button">
          Get Started <ArrowRight size={18} />
        </Link>
      </section>

      {/* Contact Section */}
      <section className="landing-contact-section" id="contact">
        <div className="landing-section-heading">
          <span className="landing-section-eyebrow">GET IN TOUCH</span>
          <h2>Let's connect</h2>
          <p>
            Have a question or want to connect? Feel free to reach out.
          </p>
        </div>

        <div className="landing-contact-grid">
          <a
            href="mailto:ankitv3430@gmail.com"
            className="landing-contact-card"
          >
            <span className="landing-contact-icon">
              <Mail size={22} />
            </span>
            <div>
              <h3>Email</h3>
              <p>ankitv3430@gmail.com</p>
            </div>
          </a>

          <a
            href="tel:+919838733736"
            className="landing-contact-card"
          >
            <span className="landing-contact-icon">
              <Phone size={22} />
            </span>
            <div>
              <h3>Mobile</h3>
              <p>+91 9838733736</p>
            </div>
          </a>

          <a
            href="https://www.linkedin.com/in/ankitvishwakarma9740"
            target="_blank"
            rel="noopener noreferrer"
            className="landing-contact-card"
          >
            <span className="landing-contact-icon">
              <strong>in</strong>
            </span>
            <div>
              <h3>LinkedIn</h3>
              <p>ankitvishwakarma9740</p>
            </div>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <Link to="/" className="landing-brand">
          <span className="landing-brand-icon">
            <Link2 size={20} />
          </span>
          <span>LinkScale</span>
        </Link>

        <p>© {new Date().getFullYear()} LinkScale. Built to scale.</p>

        <a href="#contact">Contact</a>
      </footer>
    </div>
  );
}

export default Home;
