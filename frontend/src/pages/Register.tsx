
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
    <main>
      <h1>Create your LinkScale account</h1>

      {step === "register" ? (
        <form onSubmit={handleRegister}>
          <div>
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>

          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label htmlFor="password">Password</label>

  <input
    id="password"
    type="password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder="minimum 8 characters"
    minLength={8}
    maxLength={72}
    required
  />

  {password.length > 0 && password.length < 8 && (
    <p role="alert">
      Password must contain at least 8 characters.
    </p>
  )}

  {password.length > 72 && (
    <p role="alert">
      Password cannot exceed 72 characters.
    </p>
  )}
          </div>

          {error && <p role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Sending OTP..." : "Create Account"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify}>
          <p>
            Enter the four-digit OTP sent to <strong>{email}</strong>.
          </p>

          <div>
            <label htmlFor="otp">Verification OTP</label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength={4}
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              placeholder="Enter 4-digit OTP"
              required
            />
          </div>

          {error && <p role="alert">{error}</p>}

         <button
  type="submit"
  disabled={loading || password.length < 8 || password.length > 72}
>
  {loading ? "Sending OTP..." : "Create Account"}
</button>

          <button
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

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </main>
  );
}
