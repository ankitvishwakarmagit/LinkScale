
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import api from "../services/api";
import { useAuth } from "../hooks/useAuth";

interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    userId: number;
    token: string;
  };
}

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState<"register" | "verify">("register");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post<AuthResponse>(
        "/api/auth/register",
        { name, email, password }
      );

      setMessage(response.data.message);
      setStep("verify");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Registration failed."
        );
      } else {
        setError("Unable to connect to the server.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post<AuthResponse>(
        "/api/auth/verify-signup",
        { email, otp }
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
          err.response?.data?.message || "OTP verification failed."
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to verify OTP.");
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

          <h1>
            {step === "register"
              ? "Create your account"
              : "Verify your email"}
          </h1>

          <p>
            {step === "register"
              ? "Get started with LinkScale today."
              : "One more step to access your LinkScale account."}
          </p>
        </div>

        <div className="auth-step-indicator">
          <div className={`auth-step ${step === "register" ? "active" : "completed"}`}>
            <span>1</span>
            <small>Register</small>
          </div>

          <div className={`auth-step-line ${step === "verify" ? "completed" : ""}`} />

          <div className={`auth-step ${step === "verify" ? "active" : ""}`}>
            <span>2</span>
            <small>Verify OTP</small>
          </div>
        </div>

        {step === "register" ? (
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

            {message && (
              <p className="success-message auth-message" role="status">
                {message}
              </p>
            )}

            <button
              className="primary-button auth-submit"
              type="submit"
              disabled={
                loading ||
                password.length < 8 ||
                password.length > 72
              }
            >
              {loading ? "Sending OTP..." : "Create Account"}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleVerify}>
            <p className="auth-otp-description">
              Enter the four-digit OTP sent to{" "}
              <strong>{email}</strong>.
            </p>

            <div className="auth-field">
              <label htmlFor="otp">Verification OTP</label>
              <input
                className="form-input auth-otp-input"
                id="otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))
                }
                placeholder="0000"
                autoComplete="one-time-code"
                required
              />
            </div>

            {error && (
              <p className="error-message auth-message" role="alert">
                {error}
              </p>
            )}

            {message && (
              <p className="success-message auth-message" role="status">
                {message}
              </p>
            )}

            <button
              className="primary-button auth-submit"
              type="submit"
              disabled={loading || otp.length !== 4}
            >
              {loading ? "Verifying..." : "Verify & Create Account"}
            </button>

            <button
              className="secondary-button auth-back-button"
              type="button"
              onClick={() => {
                setStep("register");
                setOtp("");
                setError("");
                setMessage("");
              }}
            >
              Back to Registration
            </button>
          </form>
        )}

        <div className="auth-footer">
          {step === "register" ? (
            <>
              Already have an account?{" "}
              <Link to="/login">Login</Link>
            </>
          ) : (
            <>
              Already registered?{" "}
              <Link to="/login">Login</Link>
            </>
          )}
        </div>
      </div>

      <p className="auth-bottom-text">
        Simple, reliable and scalable URL management.
      </p>
    </main>
  );
}