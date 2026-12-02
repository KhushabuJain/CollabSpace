# Architecture note

## What I prioritized
1. **Correct access logic on the server.** Every document route goes through `getAccess()` in `lib/docs.ts` (owner / editor / viewer / none). The UI hides controls, but enforcement never relies on that. Users without access get a 404, not a 403, so document existence isn't leaked.
2. **A usable editor over a long feature list.** TipTap (ProseMirror) gives real rich text, undo/redo and lists. Autosave shows its state and keeps unsaved changes for retry if a save fails; the browser warns before leaving with unsaved edits.
3. **Safe, simple persistence.** Content is stored as HTML, sanitized server-side against a whitelist on every write and import, so stored content can't carry scripts. Three tables: `users`, `documents`, `shares(document_id, user_id, role)`.
4. **A deployable stack with no paid dependency.** libSQL runs on a local file in dev and on Turso's free tier in production with the same code.

## Key decisions
- **Next.js full-stack** so one deployable holds UI and API. Route handlers stay thin; logic lives in `lib/` so it's unit-testable without HTTP.
- **Seeded accounts + signed-cookie sessions** (HMAC, httpOnly, scrypt password hashes). Real auth was out of scope, but it isn't a "pick a user" shortcut, so sharing is exercised across real sessions.
- **Two share roles** (editor / viewer) because the role check is a small addition to the same code path.
- **Import creates a new document** rather than attaching files: it fits the "turn a file into an editable doc" flow and needs no blob storage.
- **HTML over JSON for content**: easy to render, sanitize, import into and export from. TipTap JSON would be more robust for future collaboration.

## Deliberately cut
- Real-time collaboration. Concurrent edits are last-write-wins on the whole document body.
- Comments, version history, export, sign-up/password reset, email invitations (sharing is to existing users only).
- Image uploads and attachments; tables; font sizes beyond headings.
- Rate limiting and CSRF tokens (relies on `SameSite=Lax` cookies and JSON-only mutation endpoints).

## What I'd build next (2–4 hours)
1. Version history (snapshot on save every N minutes) and Markdown export.
2. Presence indicators, then Yjs for conflict-free simultaneous editing, which means moving to TipTap JSON/Yjs state.
3. Share by link, invitations for people without accounts, and playwright tests for the two-user flow.
