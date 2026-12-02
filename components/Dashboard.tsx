
"use client";

import { useRef, useState } from "react";
import { api } from "./api";

type Item = {
  id: string;
  title: string;
  updatedAt: string;
  ownerName: string;
  role: "owner" | "editor" | "viewer";
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function Dashboard({
  user,
  owned,
  shared,
}: {
  user: { name: string };
  owned: Item[];
  shared: Item[];
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function run(fn: () => Promise<{ id: string } | void>) {
    setBusy(true);
    setError("");

    try {
      const result = await fn();

      if (result && "id" in result) {
        window.location.href = `/docs/${result.id}`;
      } else {
        window.location.reload();
      }
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  const create = () =>
    run(() =>
      api<{ id: string }>("/api/docs", "POST", {
        title: "Untitled document",
      })
    );

  const upload = (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return run(() =>
      api<{ id: string }>("/api/upload", "POST", formData)
    );
  };

  const remove = (doc: Item) =>
    confirm(
      `Delete "${doc.title}"? This also removes it for anyone it's shared with.`
    ) &&
    run(() => api(`/api/docs/${doc.id}`, "DELETE"));

  const logout = () =>
    run(async () => {
      await api("/api/logout", "POST");
      window.location.href = "/";
    });

  const filteredOwned = owned.filter((doc) =>
    doc.title.toLowerCase().includes(search.toLowerCase())
  );

  const filteredShared = shared.filter((doc) =>
    doc.title.toLowerCase().includes(search.toLowerCase())
  );

  const firstName = user.name.split(" ")[0];

  return (
    <>
      <header className="bar">
        <a href="/" className="workspace-brand">
          <span className="brand-mark">C</span>
          <span className="brand">CollabSpace</span>
        </a>

        <span className="spacer" />

        <div className="user-menu">
          <div className="user-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <span className="user-name">{user.name}</span>
          <button className="ghost signout-button" onClick={logout} disabled={busy}>
            Sign out
          </button>
        </div>
      </header>

      <main className="dash">
        <section className="welcome-section">
          <div>
            <span className="eyebrow">YOUR WORKSPACE</span>
            <h1>Welcome back, {firstName} <span>✦</span></h1>
            <p className="muted">
              Your ideas, documents and collaboration — all in one place.
            </p>
          </div>

          <div className="workspace-stats">
            <div className="stat-card">
              <span className="stat-number">{owned.length}</span>
              <span className="muted small">My documents</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{shared.length}</span>
              <span className="muted small">Shared with me</span>
            </div>
          </div>
        </section>

        <section className="workspace-toolbar">
          <div>
            <h2 className="toolbar-heading">Your documents</h2>
            <p className="muted small">Create something new or continue where you left off.</p>
          </div>

          <div className="workspace-actions">
            <button
              className="import-button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
            >
              <span>↑</span> Import file
            </button>

            <button className="primary create-button" onClick={create} disabled={busy}>
              <span>＋</span> New document
            </button>

            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.docx"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) upload(file);
                e.target.value = "";
              }}
            />
          </div>
        </section>

        <div className="workspace-search">
          <span className="search-symbol">⌕</span>
          <input
            type="search"
            placeholder="Search your documents..."
            aria-label="Search documents"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="ghost clear-search" onClick={() => setSearch("")}>
              Clear
            </button>
          )}
        </div>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {busy && (
          <p className="muted small" role="status">
            Working on your request...
          </p>
        )}

        <Section
          title="Created by me"
          subtitle="Your personal documents"
          empty={search ? "No matching documents found." : "Your workspace is ready for its first document."}
          items={filteredOwned}
          onDelete={remove}
        />

        <Section
          title="Shared with me"
          subtitle="Documents your team has shared with you"
          empty={search ? "No matching shared documents found." : "Documents shared with you will appear here."}
          items={filteredShared}
        />

        <footer className="workspace-footer">
          <span>CollabSpace</span>
          <span>Made for better collaboration.</span>
        </footer>
      </main>
    </>
  );
}

function Section({
  title,
  subtitle,
  empty,
  items,
  onDelete,
}: {
  title: string;
  subtitle: string;
  empty: string;
  items: Item[];
  onDelete?: (doc: Item) => void;
}) {
  return (
    <section className="document-section">
      <div className="section-heading">
        <div>
          <h2>{title}</h2>
          <p className="muted small">{subtitle}</p>
        </div>
        <span className="section-count">{items.length}</span>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">▤</div>
          <p>{empty}</p>
        </div>
      ) : (
        <div className="document-grid">
          {items.map((doc) => (
            <article className="document-card" key={doc.id}>
              <div className="document-card-top">
                <div className="document-icon">▤</div>
                {doc.role !== "owner" && (
                  <span className={`badge ${doc.role}`}>
                    {doc.role === "editor" ? "Can edit" : "View only"}
                  </span>
                )}
              </div>

              <a href={`/docs/${doc.id}`} className="document-card-link">
                <h3 className="doc-title">{doc.title}</h3>
                <p className="muted small">
                  {doc.role === "owner"
                    ? "Created by you"
                    : `Shared by ${doc.ownerName}`}
                </p>
              </a>

              <div className="document-card-bottom">
                <span className="muted small">Updated {fmt(doc.updatedAt)}</span>
                {onDelete && (
                  <button
                    className="ghost danger card-delete"
                    onClick={() => onDelete(doc)}
                    aria-label={`Delete ${doc.title}`}
                  >
                    Delete
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
