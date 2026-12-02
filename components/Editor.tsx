
"use client";

import { useEffect, useRef, useState } from "react";
import {
  useEditor,
  EditorContent,
  type Editor as TipTap,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { api } from "./api";
import ShareDialog from "./ShareDialog";

type Doc = {
  id: string;
  title: string;
  content: string;
  ownerName: string;
  role: "owner" | "editor" | "viewer";
};

type Status = "saved" | "saving" | "error";

export default function Editor({ doc }: { doc: Doc }) {
  const canEdit = doc.role !== "viewer";
  const [title, setTitle] = useState(doc.title);
  const [status, setStatus] = useState<Status>("saved");
  const [error, setError] = useState("");
  const [sharing, setSharing] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef<{ title?: string; content?: string }>({});

  async function flush() {
    const patch = pending.current;
    pending.current = {};

    if (!Object.keys(patch).length) return;

    setStatus("saving");

    try {
      await api(`/api/docs/${doc.id}`, "PATCH", patch);
      setStatus("saved");
      setError("");
    } catch (e) {
      pending.current = { ...patch, ...pending.current };
      setStatus("error");
      setError((e as Error).message);
    }
  }

  function queue(patch: { title?: string; content?: string }) {
    pending.current = { ...pending.current, ...patch };
    setStatus("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 800);
  }

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
    ],
    content: doc.content,
    editable: canEdit,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-label": "Document body",
        class: "prose",
      },
    },
    onUpdate: ({ editor }) => queue({ content: editor.getHTML() }),
  });

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (Object.keys(pending.current).length) e.preventDefault();
    };

    window.addEventListener("beforeunload", warn);

    return () => {
      window.removeEventListener("beforeunload", warn);
      clearTimeout(timer.current);
    };
  }, []);

  const commitTitle = () => {
    const trimmed = title.trim();

    if (!trimmed) {
      setTitle(doc.title);
      return;
    }

    if (trimmed !== title) setTitle(trimmed);

    if (trimmed !== doc.title) {
      queue({ title: trimmed });
    }
  };

  return (
    <main className="editor-workspace">
      <header className="editor-header">
        <a href="/" className="editor-back">
          <span>←</span> Documents
        </a>

        <div className="editor-header-center">
          <span className="editor-brand-mark">C</span>
          <span>CollabSpace</span>
        </div>

        <div className="editor-header-right">
          <span className={`editor-save-status ${status}`} role="status">
            <span className="status-dot" />
            {status === "saving"
              ? "Saving changes"
              : status === "error"
                ? "Not saved"
                : canEdit
                  ? "All changes saved"
                  : "Read only"}
          </span>

          {doc.role === "owner" ? (
            <button
              className="primary editor-share-button"
              onClick={() => setSharing(true)}
            >
              Share document ↗
            </button>
          ) : (
            <span className={`badge ${doc.role}`}>
              {doc.role === "editor" ? "Can edit" : "View only"}
            </span>
          )}
        </div>
      </header>

      <section className="editor-document-heading">
        <div className="editor-document-meta">
          <span className="eyebrow">DOCUMENT WORKSPACE</span>
          <span className="editor-meta-divider">/</span>
          <span className="muted small">
            {doc.role === "owner"
              ? "Your document"
              : `Shared by ${doc.ownerName}`}
          </span>
        </div>

        <input
          className="editor-title-input"
          value={title}
          readOnly={!canEdit}
          maxLength={120}
          aria-label="Document title"
          onChange={(e) => setTitle(e.target.value)}
          onBlur={commitTitle}
          onKeyDown={(e) =>
            e.key === "Enter" &&
            (e.target as HTMLInputElement).blur()
          }
        />

        <p className="editor-subtitle">
          {canEdit
            ? "Your ideas, captured in one place."
            : "You have read-only access to this document."}
        </p>
      </section>

      {canEdit && <Toolbar editor={editor} />}

      {error && (
        <p className="error banner editor-error" role="alert">
          {error}{" "}
          <button className="link" onClick={flush}>
            Retry
          </button>
        </p>
      )}

      <section className="editor-canvas-area">
        <div className="editor-paper">
          <div className="editor-paper-top">
            <span className="muted small">CONTENT</span>
            <span className="muted small">
              {canEdit ? "Editing enabled" : "Viewing"}
            </span>
          </div>
          <EditorContent editor={editor} />
        </div>
      </section>

      <footer className="editor-footer">
        <span>Made for ideas that work better together.</span>
        <span>CollabSpace</span>
      </footer>

      {sharing && (
        <ShareDialog
          docId={doc.id}
          onClose={() => setSharing(false)}
        />
      )}
    </main>
  );
}

function Toolbar({ editor }: { editor: TipTap | null }) {
  if (!editor) return <div className="toolbar" />;

  const B = (
    label: string,
    active: boolean,
    run: () => void,
    text: React.ReactNode,
    cls = ""
  ) => (
    <button
      type="button"
      className={`tb ${cls} ${active ? "on" : ""}`}
      aria-label={label}
      aria-pressed={active}
      title={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={run}
    >
      {text}
    </button>
  );

  const c = () => editor.chain().focus();

  return (
    <div className="toolbar editor-toolbar" role="toolbar" aria-label="Formatting">
      <div className="toolbar-group">
        {B("Bold", editor.isActive("bold"), () => c().toggleBold().run(), "B", "b")}
        {B("Italic", editor.isActive("italic"), () => c().toggleItalic().run(), "I", "i")}
        {B("Underline", editor.isActive("underline"), () => c().toggleUnderline().run(), "U", "u")}
      </div>

      <span className="sep" />

      <div className="toolbar-group">
        {B("Heading 1", editor.isActive("heading", { level: 1 }), () => c().toggleHeading({ level: 1 }).run(), "H1")}
        {B("Heading 2", editor.isActive("heading", { level: 2 }), () => c().toggleHeading({ level: 2 }).run(), "H2")}
        {B("Normal text", editor.isActive("paragraph"), () => c().setParagraph().run(), "Text")}
      </div>

      <span className="sep" />

      <div className="toolbar-group">
        {B("Bulleted list", editor.isActive("bulletList"), () => c().toggleBulletList().run(), "• List")}
        {B("Numbered list", editor.isActive("orderedList"), () => c().toggleOrderedList().run(), "1. List")}
      </div>

      <span className="sep" />

      <div className="toolbar-group">
        {B("Undo", false, () => c().undo().run(), "↶")}
        {B("Redo", false, () => c().redo().run(), "↷")}
      </div>
    </div>
  );
}
