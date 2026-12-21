"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("test@example.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login failed.");
        return;
      }

      setSuccess(`Signed in as ${data.user.email}`);
      window.dispatchEvent(new Event("qa-auth-updated"));
      window.dispatchEvent(new Event("qa-cart-updated"));
      router.push("/products");
      router.refresh();
    } catch {
      setError("Network error while logging in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 460 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sign In</h1>
          <p className="page-subtitle">
            Log in with your demo account to track orders and prefill checkout.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="alert alert-info">
          Demo credentials: <strong>test@example.com</strong> /{" "}
          <strong>Password123!</strong>
        </div>

        {error && (
          <div className="alert alert-error" role="alert" data-testid="login-error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" data-testid="login-success-message">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login-email" className="label">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="test@example.com"
              required
              data-testid="login-email-input"
            />
          </div>

          <div className="field">
            <label htmlFor="login-password" className="label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              data-testid="login-password-input"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={submitting}
            data-testid="login-submit-button"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="row-between mt-2" style={{ fontSize: "0.88rem" }}>
          <Link
            href="/products"
            className="muted"
            data-testid="login-guest-products-link"
          >
            Continue as guest →
          </Link>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setEmail("test@example.com");
              setPassword("Password123!");
            }}
            data-testid="login-autofill-button"
          >
            Autofill Demo
          </button>
        </div>
      </div>
    </main>
  );
}
