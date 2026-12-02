
"use client";

import { useState } from "react";
import { api } from "./api";

const DEMO = [
  { name: "Alice Rao", email: "alice@example.com" },
  { name: "Bob Mehta", email: "bob@example.com" },
  { name: "Carol Iyer", email: "carol@example.com" },
];

export default function Login() {
  const [email, setEmail] = useState("alice@example.com");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      await api("/api/login", "POST", { email, password });
      window.location.href = "/";
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="login login-redesigned">
      <div className="login-layout">
        <section className="login-intro">
          <a href="/" className="login-brand">
            <span className="brand-mark">C</span>
            <span>CollabSpace</span>
          </a>

          <div className="login-hero">
            <span className="eyebrow">YOUR SPACE. YOUR IDEAS.</span>

            <h1>
              Great ideas
              <br />
              are better
              <br />
              <span>together.</span>
            </h1>

            <p>
              A simple, focused workspace to create documents,
              share ideas and collaborate with your team.
            </p>

            <div className="login-features">
              <div>
                <span className="feature-icon">✦</span>
                <span>Beautiful document editing</span>
              </div>
              <div>
                <span className="feature-icon">↗</span>
                <span>Seamless team collaboration</span>
              </div>
              <div>
                <span className="feature-icon">◈</span>
                <span>Control who can view or edit</span>
              </div>
            </div>
          </div>

          <p className="login-copyright">
            © {new Date().getFullYear()} CollabSpace
          </p>
        </section>

        <section className="login-form-side">
          <div className="login-card login-card-redesigned">
            <div className="login-card-heading">
              <span className="login-mini-icon">✦</span>
              <span className="eyebrow">WELCOME BACK</span>
            </div>

            <h2>Sign in to your workspace</h2>
            <p className="muted">
              Enter your details to continue where you left off.
            </p>

            <form onSubmit={submit}>
              <label>
                Email address
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  autoComplete="username"
                  placeholder="you@example.com"
                  required
                />
              </label>

              <label>
                Password
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                />
              </label>

              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}

              <button className="primary login-submit" disabled={busy}>
                {busy ? "Signing in..." : "Sign in to CollabSpace →"}
              </button>
            </form>

            <div className="demo demo-redesigned">
              <div>
                <strong>Explore with a demo account</strong>
                <p className="muted small">
                  Select an account to fill in its email.
                </p>
              </div>

              <div className="demo-users">
                {DEMO.map((u) => (
                  <button
                    key={u.email}
                    type="button"
                    className={`demo-user ${email === u.email ? "selected" : ""}`}
                    onClick={() => setEmail(u.email)}
                  >
                    <span className="demo-avatar">
                      {u.name.charAt(0)}
                    </span>
                    <span>
                      <strong>{u.name}</strong>
                      <small>{u.email}</small>
                    </span>
                    <span className="demo-arrow">→</span>
                  </button>
                ))}
              </div>

              <p className="muted small demo-password">
                Demo password: password123
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
