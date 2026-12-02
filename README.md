# CollabSpace: A Lightweight Collaborative Document Editor

A collaborative document editor built with Next.js, TypeScript, TipTap, and libSQL/SQLite, with Turso for production persistence.

## Features

- **Document management:** Create, rename, edit, and reopen documents.
- **Autosave:** Saves changes using an 800 ms debounce, with visible save status.
- **Rich text editing:** Bold, italic, underline, H1/H2/H3 headings, bulleted and numbered lists, undo, and redo.
- **File import:** Import `.txt`, `.md`, and `.docx` files (maximum 2 MB) as new editable documents.
- **Document sharing:** Share documents with existing users as Editor or Viewer.
- **Access control:** Owners can remove and re-share collaborators to change their roles. Viewers have read-only access.
- **Dashboard:** Separate sections for documents owned by the current user and documents shared with them.
- **Persistence:** Documents and sharing permissions are stored in SQL and survive refreshes and server restarts.

## Tech Stack

- Next.js 15 (App Router)
- React and TypeScript
- TipTap / ProseMirror
- libSQL / SQLite
- Turso for production database hosting
- Vitest for automated tests

## Run Locally

Requirements: Node.js 18.18 or later.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The local database (`local.db`) is created automatically, and demo users are seeded when the application initializes.

### Useful Commands

```bash
npm test
npm run build
npm start
```

`npm run build` creates an optimized production build. Run `npm start` after building to test the production server locally.

## Demo Accounts

All demo accounts use the password `password123`.

| Name | Email |
|---|---|
| Alice Rao | alice@example.com |
| Bob Mehta | bob@example.com |
| Carol Iyer | carol@example.com |

### Try the Sharing Flow

1. Sign in as Alice.
2. Create a document and enter some content.
3. Open Share and add `bob@example.com` as Viewer.
4. Open another browser profile or private window and sign in as Bob.
5. Confirm the document appears under Shared with me and is read-only.
6. Return to Alice, remove Bob's access, and share the document again with Bob as Editor.
7. Sign in as Bob again and verify that editing is permitted.

## Production Deployment

The intended deployment setup is Vercel with a Turso database.

1. Create a Turso database.
2. Obtain its database URL and authentication token.
3. Push the project to GitHub and import the repository into Vercel.
4. Configure the following environment variables in Vercel:

   - `DATABASE_URL`
   - `DATABASE_AUTH_TOKEN`
   - `SESSION_SECRET`

5. Deploy and verify document creation, editing, and sharing on the live application.

See `.env.example` for the environment variable names and local configuration guidance.

**Important:** SQLite on Vercel's temporary filesystem is not suitable for persistent production data. Use Turso or another supported persistent database.

## Project Structure

```text
app/              Next.js pages and API route handlers
components/       Login, Dashboard, Editor, ShareDialog
lib/docs.ts       Document and sharing logic
lib/import.ts     TXT, Markdown, and DOCX import
lib/sanitize.ts   HTML sanitization
lib/db.ts         Database schema and initialization
tests/            Automated document and import tests
```

## Known Limitations

- No real-time simultaneous collaboration; concurrent edits use last-write-wins behavior.
- No comments or version history.
- No document export.
- No self-service registration or password reset.
- Sharing is limited to existing users.
- No image or file attachments inside documents.

See [ARCHITECTURE.md](ARCHITECTURE.md) for implementation decisions, trade-offs, and possible future improvements.

See [AI_WORKFLOW.md](AI_WORKFLOW.md) for the AI tools used and the verification process.