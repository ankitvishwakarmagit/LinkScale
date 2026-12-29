
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import api from "../services/api";
import { useAuth } from "../hooks/useAuth";

interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    userId: string;
    token: string;
  };
}

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post<AuthResponse>(
        "/api/auth/register",
        { name, email, password }
      );

      const token = response.data.data?.token;

      if (!token) {
        throw new Error("Authentication token was not returned.");
      }

      login(token);
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Registration failed."
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to connect to the server.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">L</div>

          <h1>Create your account</h1>

          <p>Get started with LinkScale today.</p>
        </div>

        <form className="auth-form" onSubmit={handleRegister}>
          <div className="auth-field">
            <label htmlFor="name">Full Name</label>

            <input
              className="form-input"
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              autoComplete="name"
              maxLength={100}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="email">Email Address</label>

            <input
              className="form-input"
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>

            <input
              className="form-input"
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
            />

            <span className="auth-hint">
              Password must contain 8–72 characters.
            </span>

            {password.length > 0 && password.length < 8 && (
              <p className="error-message auth-inline-message" role="alert">
                Password must contain at least 8 characters.
              </p>
            )}

            {password.length > 72 && (
              <p className="error-message auth-inline-message" role="alert">
                Password cannot exceed 72 characters.
              </p>
            )}
          </div>

          {error && (
            <p className="error-message auth-message" role="alert">
              {error}
            </p>
          )}

          <button
            className="primary-button auth-submit"
            type="submit"
            disabled={
              loading ||
              !name.trim() ||
              !email.trim() ||
              password.length < 8 ||
              password.length > 72
            }
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{" "}
          <Link to="/login">Login</Link>
        </div>
      </div>

      <p className="auth-bottom-text">
        Simple, reliable and scalable URL management.
      </p>
    </main>
  );
}