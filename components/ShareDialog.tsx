
"use client";

import { useEffect, useState } from "react";
import { api } from "./api";

type Share = {
  userId: string;
  name: string;
  email: string;
  role: "editor" | "viewer";
};

export default function ShareDialog({
  docId,
  onClose,
}: {
  docId: string;
  onClose: () => void;
}) {
  const [shares, setShares] = useState<Share[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("editor");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () =>
    api<Share[]>(`/api/docs/${docId}/shares`, "GET")
      .then(setShares)
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await api(`/api/docs/${docId}/shares`, "POST", { email, role });
      setEmail("");
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(userId: string) {
    setError("");

    try {
      await api(`/api/docs/${docId}/shares`, "DELETE", { userId });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="overlay share-overlay" onClick={onClose}>
      <div
        className="dialog share-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Share document"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="share-dialog-header">
          <div className="share-heading-icon">↗</div>
          <button
            type="button"
            className="share-close"
            onClick={onClose}
            aria-label="Close sharing dialog"
          >
            ×
          </button>
          <span className="eyebrow">COLLABORATION</span>
          <h2>Share your document</h2>
          <p className="muted">
            Invite teammates to work with you. You decide what they can access.
          </p>
        </div>

        <form onSubmit={add} className="share-form share-form-redesigned">
          <label htmlFor="share-email">Teammate's email address</label>
          <input
            id="share-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            type="email"
            required
            autoFocus
          />

          <label htmlFor="share-role">Access permission</label>
          <select
            id="share-role"
            value={role}
            onChange={(e) =>
              setRole(e.target.value as "editor" | "viewer")
            }
          >
            <option value="editor">Can edit — edit and view</option>
            <option value="viewer">View only — read access</option>
          </select>

          <button className="primary share-submit" disabled={busy}>
            {busy ? "Sharing..." : "Send invitation →"}
          </button>
        </form>

        {error && (
          <p className="error share-error" role="alert">
            {error}
          </p>
        )}

        <div className="share-members">
          <div className="share-members-heading">
            <div>
              <h3>People with access</h3>
              <p className="muted small">
                {shares.length} {shares.length === 1 ? "person" : "people"} invited
              </p>
            </div>
            <span className="share-count">{shares.length}</span>
          </div>

          {shares.length === 0 ? (
            <div className="share-empty">
              <span>◎</span>
              <strong>Just you for now</strong>
              <p className="muted small">
                Add a teammate above to start collaborating.
              </p>
            </div>
          ) : (
            <div className="share-member-list">
              {shares.map((s) => (
                <div className="share-member" key={s.userId}>
                  <span className="share-member-avatar">
                    {s.name.charAt(0).toUpperCase()}
                  </span>

                  <div className="share-member-info">
                    <strong>{s.name}</strong>
                    <span className="muted small">{s.email}</span>
                  </div>

                  <span className={`badge ${s.role}`}>
                    {s.role === "editor" ? "Editor" : "Viewer"}
                  </span>

                  <button
                    type="button"
                    className="share-remove"
                    onClick={() => remove(s.userId)}
                    aria-label={`Remove ${s.name}`}
                    title="Remove access"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="share-dialog-footer">
          <span className="muted small">
            Permissions can be changed by removing and re-sharing.
          </span>
          <button type="button" className="primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
