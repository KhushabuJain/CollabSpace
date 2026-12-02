# AI Workflow Note

## Tools Used
- **Claude:** Used to plan the initial project scope and scaffold the first working version, including the database schema, API routes, editor, tests, and documentation.
- **ChatGPT:** Used during project review, debugging, Next.js compatibility updates, UI redesign planning, and step-by-step testing and documentation review.
- **Visual Studio Code / Terminal:** Used to inspect and edit source files, run the application, execute tests, and verify production builds.

## Where AI Materially Sped Up Development
- Breaking the assignment into a prioritized set of core features.
- Generating initial boilerplate for the database, API routes, document editor, sharing, and automated tests.
- Reviewing compatibility issues during the Next.js 15 migration.
- Improving the visual design of the login page, dashboard, document editor, and sharing dialog while retaining existing application functionality.
- Identifying the need for persistent production storage rather than relying on Vercel's temporary filesystem. The application uses libSQL locally and Turso for production.

## What I Changed or Rejected
- Updated the application to Next.js 15 and adjusted asynchronous request and cookie APIs for compatibility.
- Corrected session-cookie security behavior so local production-style testing does not incorrectly require HTTPS.
- Kept document authorization enforced on the server instead of relying only on hidden UI controls.
- Chose a dark, premium interface and redesigned the main screens while preserving the existing API and database logic.
- Prioritized document creation, editing, import, sharing, and persistence instead of adding optional real-time collaboration features.
- Kept sharing limited to existing registered/demo users rather than implementing a full invitation and email system.
- Permissions are changed by removing and re-sharing a collaborator with the desired role.

## How I Verified Correctness and Quality

### Automated Verification
- Ran `npm test`: all 10 tests passed across two test files.
- Ran `npm run build`: production compilation, linting, type checking, and static page generation completed successfully.

### Manual Browser Verification
- Signed in using the demo accounts.
- Created, renamed, edited, and reopened documents.
- Verified autosave by refreshing the page and checking that document content remained.
- Tested bold, italic, underline, headings, bulleted lists, numbered lists, undo, and redo.
- Imported TXT, Markdown, and DOCX files.
- Tested document sharing between Alice and Bob.
- Verified viewer access is read-only and editor access allows changes.
- Revoked access and confirmed the shared document was no longer visible to the removed user.
- Restarted the development server and verified that saved documents remained available.

### Remaining Verification
- Production deployment and live URL are not yet confirmed.
- The 3–5 minute walkthrough video and final Google Drive submission folder remain to be completed.