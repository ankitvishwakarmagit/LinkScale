import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LogOut,
  Link as LinkIcon,
  MousePointerClick,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";

interface UserUrl {
  short_code: string;
  original_url: string;
  created_at: string;
  is_active: boolean;
  expires_at: string | null;
  total_clicks: number;
  last_clicked_at: string | null;
}

interface DashboardData {
  totalUrls: number;
  totalClicks: number;
  activeUrls: number;
  inactiveUrls: number;
  expiredUrls: number;
  urls: UserUrl[];
}

interface DashboardResponse {
  success: boolean;
  data: DashboardData;
}

interface CreateUrlResponse {
  success: boolean;
  message: string;
  data: {
    short_code: string;
  };
}

export default function Dashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [originalUrl, setOriginalUrl] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const [refresh, setRefresh] = useState(0);

  const [currentTime, setCurrentTime] = useState(0);

  async function handleCreateUrl(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setCreating(true);
    setCreateError("");
    setCreateSuccess("");

    try {
      const trimmedUrl = originalUrl.trim();
      const parsedUrl = new URL(trimmedUrl);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Only HTTP and HTTPS URLs are supported.");
      }

      const response = await api.post<CreateUrlResponse>("/api/urls", {
        originalUrl: trimmedUrl,
      });

      setCreateSuccess(
        `Short URL created successfully: ${response.data.data.short_code}`,
      );

      setOriginalUrl("");
      setRefresh((previous) => previous + 1);
    } catch (err: unknown) {
      if (err instanceof Error && !("response" in err)) {
        setCreateError(err.message);
      } else {
        const axiosError = err as {
          response?: { data?: { message?: string } };
        };

        setCreateError(
          axiosError.response?.data?.message || "Unable to create short URL.",
        );
      }
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true);
      setError("");
      setCurrentTime(Date.now());

      try {
        const response = await api.get<DashboardResponse>(
          "/api/dashboard/overview",
        );

        setData(response.data.data);
      } catch {
        setError("Unable to load dashboard data. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [refresh]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  if (loading) {
    return (
      <main className="page-container">
        <p>Loading dashboard...</p>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="page-container">
        <p className="error-message">
          {error || "Dashboard data unavailable."}
        </p>
        <button
          className="primary-button"
          onClick={() => setRefresh((previous) => previous + 1)}
        >
          Retry
        </button>
        <button className="secondary-button" onClick={handleLogout}>
          Logout
        </button>
      </main>
    );
  }

  const stats = [
    { label: "Total URLs", value: data.totalUrls, icon: LinkIcon },
    { label: "Total Clicks", value: data.totalClicks, icon: MousePointerClick },
    { label: "Active URLs", value: data.activeUrls, icon: CheckCircle },
    { label: "Inactive URLs", value: data.inactiveUrls, icon: XCircle },
    { label: "Expired URLs", value: data.expiredUrls, icon: Clock },
  ];

  const apiBaseUrl =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

  return (
    <div className="app-shell">
      <nav className="topbar">
        <Link to="/dashboard" className="brand">
          <LinkIcon size={22} />
          LinkScale
        </Link>

        <div className="nav-links">
          <Link to="/dashboard" className="active">
            Dashboard
          </Link>
          <a href="#urls">My URLs</a>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={15} />
          Logout
        </button>
      </nav>

      <main className="page-container">
        <header className="page-heading">
          <div>
            <h1>LinkScale Dashboard</h1>
            <p>Manage your shortened URLs and track performance.</p>
          </div>
        </header>

        <section className="stats-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article className="stat-card" key={stat.label}>
                <Icon className="stat-icon" size={23} />
                <p className="stat-label">{stat.label}</p>
                <h2 className="stat-value">{stat.value}</h2>
              </article>
            );
          })}
        </section>

        <section className="panel">
          <h2 className="panel-title">Create a Short URL</h2>

          <form className="create-form" onSubmit={handleCreateUrl}>
            <input
              className="form-input"
              type="url"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="Enter your long URL"
              required
            />

            <button
              className="primary-button"
              type="submit"
              disabled={creating}
            >
              {creating ? "Creating..." : "Shorten URL"}
              {!creating && <ArrowRight size={16} />}
            </button>
          </form>

          {createError && (
            <p className="error-message" role="alert">
              {createError}
            </p>
          )}

          {createSuccess && <p className="success-message">{createSuccess}</p>}
        </section>

        <section className="panel" id="urls">
          <h2 className="panel-title">My URLs ({data.urls.length})</h2>

          {data.urls.length === 0 ? (
            <p>No URLs created yet. Create your first short URL above.</p>
          ) : (
            <div className="url-table-wrapper">
              <table className="url-table">
                <thead>
                  <tr>
                    <th>Short URL</th>
                    <th>Original URL</th>
                    <th>Clicks</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {data.urls.map((url) => {
                    const isExpired =
                      url.is_active &&
                      url.expires_at !== null &&
                      new Date(url.expires_at).getTime() <= currentTime;

                    const status = isExpired
                      ? "Expired"
                      : url.is_active
                        ? "Active"
                        : "Inactive";

                    return (
                      <tr key={url.short_code}>
                        <td>
                          <a
                            className="short-code-link"
                            href={`${apiBaseUrl}/${encodeURIComponent(url.short_code)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {url.short_code}
                          </a>
                        </td>

                        <td>
                          <span
                            className="original-url"
                            title={url.original_url}
                          >
                            {url.original_url}
                          </span>
                        </td>

                        <td>{url.total_clicks}</td>

                        <td>
                          <span
                            className={`status-badge ${
                              isExpired
                                ? "status-expired"
                                : url.is_active
                                  ? "status-active"
                                  : "status-inactive"
                            }`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>{new Date(url.created_at).toLocaleDateString()}</td>

                        <td>
                          <div className="table-actions">
                            <button
                              className="primary-button"
                              onClick={() =>
                                navigate(
                                  `/analytics/${encodeURIComponent(url.short_code)}`,
                                )
                              }
                            >
                              View Analytics
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
