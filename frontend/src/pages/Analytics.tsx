
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MousePointerClick,
  Clock,
  Link as LinkIcon,
  Copy,
  Check,
  LogOut,
} from "lucide-react";
import axios from "axios";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";

interface AnalyticsData {
  shortCode: string;
  originalUrl: string;
  isActive: boolean;
  totalClicks: number;
  lastClickedAt: string | null;
}

interface AnalyticsResponse {
  success: boolean;
  data: AnalyticsData;
}

export default function Analytics() {
  const { shortCode } = useParams<{ shortCode: string }>();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [deactivating, setDeactivating] = useState(false);
  const [copied, setCopied] = useState(false);

  

  const apiBaseUrl =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

  const shortUrl = data
    ? `${apiBaseUrl}/${encodeURIComponent(data.shortCode)}`
    : "";

  useEffect(() => {
    async function fetchAnalytics() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get<AnalyticsResponse>(
          `/api/analytics/${encodeURIComponent(shortCode || "")}`,
        );

        setData(response.data.data);
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          setError(
            err.response?.data?.message || "Unable to load URL analytics.",
          );
        } else {
          setError("Something went wrong.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [shortCode]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionError("Unable to copy the short URL.");
    }
  }

  async function handleDeactivate() {
    if (!data) return;

    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${data.shortCode}?`,
    );

    if (!confirmed) return;

    setDeactivating(true);
    setActionError("");

    try {
      await api.patch(
        `/api/urls/${encodeURIComponent(data.shortCode)}/deactivate`,
      );

      setData((previous) =>
        previous ? { ...previous, isActive: false } : previous,
      );
    } catch (err: unknown) {
      const axiosError = err as {
        response?: { data?: { message?: string } };
      };

      setActionError(
        axiosError.response?.data?.message || "Unable to deactivate URL.",
      );
    } finally {
      setDeactivating(false);
    }
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  if (loading) {
    return (
      <main className="page-container">
        <p>Loading analytics...</p>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="page-container">
        <p className="error-message" role="alert">
          {error || "Analytics data unavailable."}
        </p>
        <Link to="/dashboard" className="back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>
      </main>
    );
  }

  const lastClicked = data.lastClickedAt
    ? new Date(data.lastClickedAt).toLocaleString()
    : "No clicks recorded";

  return (
    <div className="app-shell">
      <nav className="topbar">
        <Link to="/dashboard" className="brand">
          <LinkIcon size={22} />
          LinkScale
        </Link>

        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <a href="#analytics" className="active">
            Analytics
          </a>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={15} />
          Logout
        </button>
      </nav>

      <main className="page-container" id="analytics">
        <Link to="/dashboard" className="back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <header className="page-heading">
          <div>
            <h1>URL Analytics</h1>
            <p>Performance overview for your shortened URL.</p>
          </div>
        </header>

        <section className="panel">
          <div className="analytics-short-url">
            <div>
              <h2 className="panel-title">
                <LinkIcon
                  size={19}
                  style={{
                    display: "inline",
                    verticalAlign: "middle",
                    marginRight: "8px",
                    color: "var(--green-dark)",
                  }}
                />
                Short URL
              </h2>

              <a href={shortUrl} target="_blank" rel="noreferrer">
                {shortUrl}
              </a>
            </div>

            <button className="secondary-button" onClick={handleCopy}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </section>

        <section className="panel">
          <h2 className="panel-title">Destination URL</h2>
          <p style={{ overflowWrap: "anywhere", color: "var(--muted)" }}>
            {data.originalUrl}
          </p>
        </section>

        <section className="analytics-grid">
          <article className="analytics-card">
            <MousePointerClick
              size={25}
              className="analytics-card-icon"
            />
            <p className="analytics-card-label">Total Clicks</p>
            <h2 className="analytics-card-value">{data.totalClicks}</h2>
          </article>

          <article className="analytics-card">
            <Clock size={25} className="analytics-card-icon" />
            <p className="analytics-card-label">Last Clicked</p>
            <h3 className="analytics-card-value" style={{ fontSize: "16px" }}>
              {lastClicked}
            </h3>
          </article>
        </section>

        <section className="panel" style={{ marginTop: "20px" }}>
          <h2 className="panel-title">URL Management</h2>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "16px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <p style={{ color: "var(--muted)", fontSize: "13px" }}>
                Current status
              </p>

              <span
                className={`status-badge ${
                  data.isActive ? "status-active" : "status-inactive"
                }`}
              >
                {data.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            {data.isActive && (
              <button
                className="danger-button"
                onClick={handleDeactivate}
                disabled={deactivating}
              >
                {deactivating ? "Deactivating..." : "Deactivate URL"}
              </button>
            )}
          </div>

          {actionError && (
            <p className="error-message" role="alert">
              {actionError}
            </p>
          )}

          {!data.isActive && (
            <p className="success-message">
              This URL has been deactivated.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
